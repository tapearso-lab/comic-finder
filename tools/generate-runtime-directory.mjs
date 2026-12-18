import { createHash } from 'node:crypto';
import { readFileSync, renameSync, writeFileSync, unlinkSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { validateDirectory } from '../js/planner-core.mjs';
import { runtimeSchemaVersion } from '../js/runtime-directory.mjs';

const hash = (content, encoding = 'hex') => createHash('sha256').update(content).digest(encoding);
const object = value => value !== null && typeof value === 'object' && !Array.isArray(value);

function validateProjectionInput(source) {
  validateDirectory(source);
  for (const dealer of source.dealers) {
    const methods = new Set(dealer.methods.map(method => method.id));
    for (const [id, evidence] of Object.entries(dealer.evidence)) {
      const scope = evidence?.scope;
      if (!scope || !methods.has(scope.methodId) ||
          !['discovery', 'browser'].includes(evidence.kind) ||
          (evidence.state !== undefined && !['current', 'superseded'].includes(evidence.state)) ||
          (evidence.kind === 'browser' && (
            !['exactTestCase', 'conditionalCapability', 'generalCapability'].includes(scope.applicability) ||
            !['scopedConfirmation', 'sample', 'counts', 'observation', 'inconclusive'].includes(evidence.coverage))) ||
          (scope.inputs !== undefined && (!object(scope.inputs) || !Object.values(scope.inputs).every(value =>
            typeof value === 'string' || typeof value === 'boolean' ||
            (Array.isArray(value) && value.every(item => typeof item === 'string')))))) {
        throw Error(`Invalid evidence predicate: ${dealer.id}/${id}`);
      }
    }
    if (dealer.lifecycle.implementation?.status !== 'implemented' &&
        dealer.lifecycle.implementation?.status !== 'inProgress') continue;
    const routes = dealer.methods.filter(method => method.kind === 'nativeGet' &&
      ['candidate', 'available'].includes(method.status));
    if (!routes.length) throw Error(`Missing native planning method: ${dealer.id}`);
    for (const method of routes) {
      const endpoint = new URL(method.endpoint);
      if (endpoint.protocol !== 'https:' || endpoint.username || endpoint.password || endpoint.search || endpoint.hash ||
          !Array.isArray(method.bindings) || !method.bindings.length ||
          (method.fixedQuery !== undefined && !object(method.fixedQuery)) ||
          method.bindings.some(binding => !object(binding) || typeof binding.input !== 'string' ||
            typeof binding.parameter !== 'string' || (binding.valueMap && !object(method.valueMaps?.[binding.valueMap]))) ||
          Object.values(method.fixedQuery ?? {}).some(setting => typeof setting?.value !== 'string' ||
            typeof setting.purpose !== 'string')) {
        throw Error(`Invalid native planning method: ${dealer.id}/${method.id}`);
      }
      for (const capability of Object.values(method.capabilities)) {
        if (!object(capability) || !Array.isArray(capability.evidenceIds) ||
            !capability.evidenceIds.every(id => dealer.evidence[id]?.scope?.methodId === method.id)) {
          throw Error(`Invalid capability evidence: ${dealer.id}/${method.id}`);
        }
      }
    }
  }
}

const pick = (object, keys) => Object.fromEntries(keys.filter(key => Object.hasOwn(object, key)).map(key => [key, object[key]]));
export function project(source) {
  validateProjectionInput(source);
  return { schemaVersion: source.schemaVersion, dealers: source.dealers.map(dealer => {
    const implemented = ['implemented', 'inProgress'].includes(dealer.lifecycle.implementation.status);
    return {
      ...pick(dealer, ['id', 'displayName', 'homepageUrl', 'enabled', 'currency', 'lifecycle']),
      methods: dealer.methods.map(method => ({
        ...pick(method, ['id', 'kind', 'status', 'acceptance']),
        capabilities: Object.fromEntries(Object.entries(method.capabilities).filter(([, cap]) =>
          implemented && ['reeces-rare-comics', 'dale-roberts-comics'].includes(dealer.id) && cap.evidenceIds)
          .map(([key, cap]) => [key, pick(cap, ['evidenceIds'])])),
        ...(implemented && method.kind === 'nativeGet' && ['candidate', 'available'].includes(method.status) ?
          { ...pick(method, ['endpoint', 'adapterId', 'bindings', 'valueMaps', 'currencyParameter']),
            ...(method.fixedQuery ? {fixedQuery: Object.fromEntries(Object.entries(method.fixedQuery).map(([key, value]) =>
              [key, pick(value, ['value', 'purpose'])]))} : {}) } : {}),
      })),
      evidence: implemented ? Object.fromEntries(Object.entries(dealer.evidence).map(([key, record]) => [
        key, { ...pick(record, ['kind', 'coverage', 'state']), scope: {
          ...pick(record.scope, ['methodId', 'applicability']),
          ...(record.scope.inputs ? { inputs: Object.fromEntries(Object.entries(record.scope.inputs)
            .filter(([input]) => input !== 'generatedUrl')) } : {}),
        }},
      ])) : {},
    };
  }) };
}

export function generate(sourceText, shell) {
  const runtime = project(JSON.parse(sourceText));
  const directory = JSON.stringify({
    runtimeSchemaVersion,
    sourceFingerprint: hash(sourceText),
    generatorFingerprint: hash(readFileSync(new URL(import.meta.url))),
    ...runtime,
  }) + '\n';
  const marker = /(<meta name="dealer-runtime-integrity" content=")[^"]*(">)/;
  if (!marker.test(shell)) throw Error('Missing runtime integrity marker in index.html.');
  return { directory, shell: shell.replace(marker, (_, start, end) =>
    `${start}sha256-${hash(directory, 'base64')}${end}`) };
}

const repository = new URL('../', import.meta.url);

function writeAtomically(file, value) {
  const temporary = new URL(file.href + '.tmp');
  try {
    writeFileSync(temporary, value, { flag: 'wx' });
  } catch (error) {
    throw Error('Cannot stage generated output. Check for another generation process.', { cause: error });
  }
  try {
    renameSync(temporary, file);
  } catch (error) {
    unlinkSync(temporary);
    throw error;
  }
}

export function run(args, root = repository) {
  if (args.length > 1 || (args.length && args[0] !== '--check')) throw Error('Usage: node tools/generate-runtime-directory.mjs [--check]');
  const shell = new URL('index.html', root);
  const artifact = new URL('data/dealers.runtime.json', root);
  const originalShell = readFileSync(shell, 'utf8');
  const input = readFileSync(new URL('data/dealers.json', root), 'utf8');
  const expected = generate(input, originalShell);
  if (args[0] === '--check') {
    if (readFileSync(artifact, 'utf8') !== expected.directory || originalShell !== expected.shell) {
      throw Error('Runtime directory or shell integrity pin is stale. Regenerate and validate both together.');
    }
  } else {
    writeAtomically(artifact, expected.directory);
    if (originalShell !== expected.shell) writeAtomically(shell, expected.shell);
  }
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) {
  try {
    run(process.argv.slice(2));
    console.log(process.argv[2] === '--check' ? 'Runtime directory is fresh.' : 'Generated runtime directory and shell integrity pin.');
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
