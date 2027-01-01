import { failureRecord } from './failures.mjs';
// SQLite dialect only. The host supplies synchronous statements and rollback,
// followed by a separate durability barrier. One store per exclusive writer.
import { validateAuthorization } from './admission.mjs';
import { validRestriction } from './restrictions.mjs';
import { configuration, dealers } from './configuration.mjs';
import { validateQuotas } from './quotas.mjs';

function requireState(condition) {
  if (!condition) throw Error('storage');
}
const family = key => key.startsWith('client:') ? 'clients' : key.startsWith('search:') ? 'searches' : null;
const expiry = (key, row) => family(key) === 'clients' ? row.times.at(-1) + 3600000 : row.expires ?? null;
function decode({ k, body, end }) {
  const row = JSON.parse(body);
  requireState(end === expiry(k, row));
  return row;
}

// Authorization transitions replace records via Map.set. Share only immutable
// values between detached maps. Grant keys are the only nested authorization data.
function immutable(row) {
  if (Array.isArray(row.keys)) Object.freeze(row.keys);
  return Object.freeze(row);
}

function snapshotOf(auth, previous) {
  const next = new Map(auth);
  for (const [key, row] of auth) {
    if (row !== previous.get(key)) next.set(key, immutable(structuredClone(row)));
  }
  return next;
}

const schema = [
  'CREATE TABLE authority (ordinal INTEGER PRIMARY KEY, k TEXT UNIQUE NOT NULL, body TEXT NOT NULL, population INTEGER)',
  'CREATE TABLE quota (ordinal INTEGER PRIMARY KEY, k TEXT UNIQUE NOT NULL, body TEXT NOT NULL, end INTEGER)',
  'CREATE INDEX expiry ON quota(end) WHERE end IS NOT NULL',
  'CREATE TABLE schema_version (v INTEGER PRIMARY KEY CHECK(v=1))',
];

function wake(db, settings, install) {
  const objects = [...db.exec(`SELECT sql FROM sqlite_master
    WHERE tbl_name IN ('authority','quota','schema_version') AND sql IS NOT NULL LIMIT 5`)];
  if (install) {
    requireState(!objects.length);
    for (const statement of schema) db.exec(statement);
    db.exec('INSERT INTO schema_version VALUES (1)');
    return { auth: new Map(), fixed: new Map(), keys: new Set() };
  }
  requireState(objects.length === schema.length && schema.every(sql => objects.some(row => row.sql === sql)));
  const versions = [...db.exec('SELECT v FROM schema_version LIMIT 2')];
  requireState(versions.length === 1 && versions[0].v === 1);
  const auth = new Map(), fixed = new Map(), keys = new Set();
  let population;
  for (const { k, body, population: count } of db.exec('SELECT * FROM authority ORDER BY ordinal LIMIT 2178')) {
    if (k === 'control') population = count;
    else requireState(count === null);
    requireState(!auth.has(k));
    auth.set(k, immutable(JSON.parse(body)));
  }
  requireState(auth.size === population && auth.size <= 2177);
  const control = validateAuthorization(auth, settings);
  const all = new Map();
  for (const record of db.exec('SELECT * FROM quota ORDER BY ordinal LIMIT 5520')) {
    const { k } = record, row = decode(record);
    requireState(!all.has(k));
    all.set(k, row);
    if (family(k)) keys.add(k);
    else fixed.set(k, row);
  }
  validateQuotas(all, auth, control);
  return { auth, fixed, keys };
}

// Dynamic rows are read by key or in expiry order. Keep the original values
// for validation against the prior watermark even when the draft deletes them.
function quotaDraft(db, { fixed, keys }) {
  const prior = new Map(fixed), draft = structuredClone(fixed);
  const counts = { clients: fixed.get('manifest')?.clients ?? 0, searches: fixed.get('manifest')?.searches ?? 0 };
  function load(key, record) {
    if (!keys.has(key) || prior.has(key)) return;
    const row = decode(record ?? [...db.exec('SELECT * FROM quota WHERE k=?', key)][0]);
    prior.set(key, row);
    counts[family(key)]--;
    draft.set(key, structuredClone(row));
  }
  for (const map of [prior, draft]) map.untouched = () => ({ ...counts });
  draft.get = key => {
    load(key);
    return Map.prototype.get.call(draft, key);
  };
  draft.expiring = (time, batch) => {
    for (const record of db.exec('SELECT * FROM quota INDEXED BY expiry WHERE end<=? ORDER BY end,ordinal LIMIT ?', time, batch))
      load(record.k, record);
    return draft;
  };
  return { prior, draft };
}

// Compare simple record data without encoding untouched arrays or grants.
function equal(a, b) {
  if (a === b) return true;
  if (!a || !b || typeof a !== 'object' || typeof b !== 'object') return false;
  const keys = Object.keys(a);
  return keys.length === Object.keys(b).length && keys.every(k => equal(a[k], b[k]));
}

function flush(db, table, before, after) {
  const auth = table === 'authority', column = auth ? 'population' : 'end';
  for (const key of before.keys()) {
    if (!after.has(key)) db.exec(`DELETE FROM ${table} WHERE k=?`, key);
  }
  for (const [key, row] of after) {
    const count = auth && key === 'control';
    if ((!count || before.size === after.size) && equal(before.get(key), row)) continue;
    const value = count ? after.size : auth ? null : expiry(key, row);
    db.exec(`INSERT INTO ${table}(k,body,${column}) VALUES(?,?,?)
      ON CONFLICT(k) DO UPDATE SET body=excluded.body,${column}=excluded.${column}`, key, JSON.stringify(row), value);
  }
}

export function sqliteStore(db, profile, install = false) {
  const settings = configuration(profile);
  profile = structuredClone(profile);
  requireState(settings.http && typeof install === 'boolean');
  let snapshot, tail = Promise.resolve();
  async function execute(change) {
    let prepared = false;
    try {
      const next = db.atomic(() => {
        requireState(!prepared);
        const state = snapshot ?? wake(db, settings, install);
        const auth = new Map(state.auth);
        if (!install) auth.set('control', { ...auth.get('control') });
        const { prior, draft } = quotaDraft(db, state);
        requireState(Object.prototype.toString.call(change) === '[object Function]');
        let result;
        try { result = change(auth, draft); }
        finally {
          delete draft.get;
          delete draft.expiring;
        }
        if (typeof result?.then === 'function') Promise.resolve(result).catch(() => {});
        requireState(result === true);
        if (install) requireState(auth.get('control')?.suspended);
        else validateQuotas(prior, state.auth, state.auth.get('control'));
        const control = auth.get('control');
        // The portable limit replacement transition changes the fingerprint under hold.
        const replacement = !install && control.policy !== settings.policy && control.suspended;
        let current = settings;
        if (replacement) {
          const old = state.auth.get('control');
          current = configuration({ ...profile, http: JSON.parse(control.policy).at(-1) });
          requireState(old.suspended && control.generation === old.generation + 1 &&
            current.http.delayMs === settings.http.delayMs);
        }
        validateAuthorization(auth, current);
        validateQuotas(draft, auth, control);
        flush(db, 'authority', state.auth, auth);
        flush(db, 'quota', prior, draft);
        const fixed = new Map(), added = [], removed = [];
        for (const [key, row] of draft) {
          if (!family(key)) fixed.set(key, row);
          else if (!prior.has(key)) added.push(key);
        }
        for (const key of prior.keys()) if (!draft.has(key)) removed.push(key);
        const staged = { auth: snapshotOf(auth, state.auth), fixed: structuredClone(fixed),
          keys: state.keys, added, removed, replacement };
        prepared = true;
        return staged;
      });
      requireState(prepared);
      install = false;
      await db.sync();
      for (const key of next.removed) next.keys.delete(key);
      for (const key of next.added) next.keys.add(key);
      snapshot = next.replacement ? undefined : next;
      return { status: 'committed', value: true };
    } catch {
      snapshot = undefined;
      if (prepared) install = false;
      return { status: prepared ? 'uncertain' : 'aborted' };
    }
  }
  // One private observation per dealer, readable via the existing SQLite console.
  // Independent of the closed v1 ledger so earlier versions can still wake.
  async function recordRestriction({ id, epoch, time }, { status, signal } = {}) {
    if (!dealers.includes(id) || !Number.isSafeInteger(epoch) || epoch < 1 ||
        !Number.isSafeInteger(time) || time < 0 || !validRestriction(status, signal)) return;
    db.atomic(() => {
      db.exec(`CREATE TABLE IF NOT EXISTS last_restriction (
        dealer TEXT PRIMARY KEY, epoch INTEGER NOT NULL, observed_ms INTEGER NOT NULL,
        status INTEGER, signal TEXT NOT NULL)`);
      db.exec(`INSERT INTO last_restriction(dealer,epoch,observed_ms,status,signal) VALUES(?,?,?,?,?)
        ON CONFLICT(dealer) DO UPDATE SET epoch=excluded.epoch, observed_ms=excluded.observed_ms,
        status=excluded.status, signal=excluded.signal WHERE excluded.epoch > last_restriction.epoch`,
        id, epoch, time, status, signal);
    });
    await db.sync();
  }
  // Independent synchronous transaction. No ledger mutation or extra remote call.
  function recordFailure(dealer, time, observation) {
    const record = failureRecord(dealer, time, observation);
    if (!record) return;
    db.atomic(() => {
      db.exec(`CREATE TABLE IF NOT EXISTS last_verification_failure (
        dealer TEXT PRIMARY KEY, observed_ms INTEGER NOT NULL, status INTEGER, body_bytes INTEGER,
        stage TEXT NOT NULL, category TEXT NOT NULL, reason TEXT NOT NULL, implementation TEXT NOT NULL)`);
      const [previous] = db.exec('SELECT observed_ms,status,body_bytes,reason,implementation FROM last_verification_failure WHERE dealer=?', dealer);
      if (previous) {
        const same = previous.reason === record[6] && previous.implementation === record[7] &&
          previous.status === record[2] && previous.body_bytes === record[3];
        if (time - previous.observed_ms < (same ? 3600000 : 60000)) return;
      }
      db.exec(`INSERT OR REPLACE INTO last_verification_failure
        (dealer,observed_ms,status,body_bytes,stage,category,reason,implementation) VALUES(?,?,?,?,?,?,?,?)`, ...record);
    });
  }
  return { recordFailure, recordRestriction, transact(change) {
    const pending = tail.then(() => execute(change));
    tail = pending.then(() => undefined);
    return pending;
  } };
}
