// These templates contain only fixed labels and application constants.
// User input, decrypted records and policy values are assigned via DOM properties.
import { levels } from './database.mjs';

const options = values => values.map(value => `<option>${value}</option>`).join('');
const password = (label, name, type = 'new-password') =>
  `<label>${label}<input required maxlength="1024" name="${name}" autocomplete="${type}" type="password"></label>`;
const toggle = (name, label) => `<label class="check"><input type="checkbox" name="${name}">${label}</label>`;
const confirmPassword = password('Confirm new password', 'confirm');
const secondary = (id, label) => `<button type="button" class="secondary" id="${id}">${label}</button>`;

export const shell = `
<style>
#workspace {background:var(--background);color:var(--ink);width:min(46rem,96vw);max-width:96vw;
  max-height:94dvh;padding:0;border:1px solid var(--line);border-radius:1rem;overflow-wrap:anywhere}
#workspace::backdrop {background:#09182aba}
#workspace header {position:sticky;top:0;background:var(--surface);padding:.65rem 1rem;
  border-bottom:1px solid var(--line);z-index:1;margin:0}
#workspace header .actions {align-items:center;margin:0}
#workspace h2 {margin:0 auto 0 0}
#workspace [role=status] {margin:.3rem 0 0}
#workspace section {padding:1rem}
#workspace article, #workspace details, #workspace form {margin:.75rem 0}
#workspace summary {cursor:pointer;font-weight:650;padding:.65rem 0;color:var(--accent)}
#workspace pre {white-space:pre-wrap;overflow-wrap:anywhere;font:inherit;font-size:.9rem}
#workspace textarea {height:10rem}
#workspace button:disabled {opacity:.55;cursor:default}
#workspace small {display:block;color:var(--muted)}
#workspace :focus {scroll-margin-top:10rem}
#workspace progress {width:100%}
</style>
<header>
<div class="actions"><h2 id="activity-heading">Activity</h2>
<button id="lock">Lock Activity</button>${secondary('leave','Close')}</div>
<p role="status" id="notice"></p>
<div id="busy" hidden><progress aria-label="Records processed"></progress>${secondary('cancel','Cancel')}</div>
</header>
<section id="panel"></section>`;

export function auth(setup) {
  return `<h3>${setup ? 'Protect your activity' : 'Activity is locked'}</h3>
    <p>Search works without a password. After setup this browser can record searches, links, actions
    and technical events even when locked. Earlier searches are never added.</p>
    <details><summary>Privacy and recovery</summary>
    <p>Records are encrypted locally. Times, record IDs, action relationships, severity, sizes,
    schema versions and policy counters remain visible. A shared browser can add records.
    Encryption cannot protect an unlocked session or a compromised device. Browser clearing or eviction can erase data.</p></details>
    <p>Use a long, unique passphrase. A forgotten password requires deleting both logs. There is no recovery key.</p>
    <form method="dialog" autocomplete="off" id="auth">
    ${setup ? toggle('searchActivity','Save search history') +
      toggle('urls','Include generated URLs, which may contain search terms') +
      toggle('diagnostics','Save technical diagnostics') : ''}
    <small id="limits"></small>
    ${password(setup ? 'New password' : 'Password', 'password', setup ? 'new-password' : 'current-password')}
    ${setup ? confirmPassword : ''}
    <button>${setup ? 'Set password and unlock' : 'Unlock'}</button></form>
    ${setup ? '' : secondary('destroy','Forgot password? Reset Activity')}`;
}

export function panel(searches) {
  const category = searches ? 'Search history' : 'Technical diagnostics';
  return `<div class="actions"><button id="history" aria-pressed="${searches}" class="${searches ? '' : 'secondary'}">Search history</button>
    <button id="diagnostics" aria-pressed="${!searches}" class="${searches ? 'secondary' : ''}">Technical diagnostics</button></div>
    <p>Locks after 15 minutes of Activity inactivity. Dates use local time.</p>
    <details><summary>${category} settings and storage</summary>
    <p id="usage"></p><p id="health"></p>
    <form method="dialog" autocomplete="off" id="settings">
    ${toggle('enabled','Record ' + category.toLowerCase())}
    ${searches ? toggle('urls','Include URLs in future searches') :
    '<label>Minimum severity<select name="threshold">' + options(levels) + '</select></label>'}
    <div class="pair">
    <label>Retention<select name="days">${[7,30,90,180,365].map(n => `<option value="${n}">${n} days</option>`).join('')}
    <option value="">Until storage limit</option></select></label>
    <label>Capacity (MB)<select name="capacity">${(searches ? [5,10,20,50,100] : [1,5,10,25,50])
      .map(n => `<option value="${n*1000000}" ${n > (searches ? 20 : 5) ? 'disabled':''}>${n}${n > (searches ? 20 : 5) ? ' · pending validation':''}</option>`).join('')}</select></label></div>
    <p>Turning off recording retains saved records. Old records still expire or rotate.</p>
    <button>Save settings</button></form>
    <div class="actions">${secondary('retry','Retry recording')}
    ${searches ? secondary('scrub','Remove stored URLs') : ''}
    ${secondary('clear','Clear this category')}${secondary('disable','Disable and clear')}</div></details>
    <details><summary>Change password</summary><form method="dialog" autocomplete="off" id="change">
    ${password('Current password','old','current-password')}${password('New password','next')}${confirmPassword}
    <button>Change password and lock all tabs</button></form></details>
    <form method="dialog" autocomplete="off" id="filters">
    <div class="pair"><label>From<input name="from" type="date"></label><label>Through<input name="through" type="date"></label></div>
    ${searches ? `<div class="pair"><label>Title<input name="title"></label><label>Issue<input name="issue"></label></div>
    <div class="pair"><label>Dealer ID<input name="dealer" placeholder="e.g. hipcomic"></label>
    <label>Outcome<select name="state"><option value="">All outcomes</option>${options(['planned','validationRejected','planningFailed','submitted'])}</select></label></div>` :
    `<label>Severity<select name="severity"><option value="">All levels</option>${options(levels.slice(0,4))}</select></label>
    <div class="pair"><label>Component<input name="component"></label><label>Event code<input name="code"></label></div>`}
    <button>Apply filters</button> ${secondary('refresh','Clear filters')}</form>
    <div class="actions">${secondary('pageSelect','Select page')}${secondary('allSelect','Select all matching')}
      ${secondary('none','Clear selection')}${secondary('remove','Delete selected')}${secondary('matching','Delete matching')}</div>
    <p id="selection"></p>
    <details id="exports"><summary>Export or copy ${category.toLowerCase()}</summary>
      <form method="dialog" autocomplete="off" id="export">
      <label>Records<select name="scope"><option value="selected">Selected</option><option value="filtered">Applied filters</option>
      <option value="dates">Dates above only</option><option value="all">All retained</option></select></label>
      <div class="pair"><label>Format<select name="format">${options(['JSON','CSV','TXT'])}</select></label>
      <label>Profile<select name="profile"><option value="share">Redacted sharing</option><option value="personal">Full personal</option></select></label></div>
      ${searches ? toggle('criteria','Include criteria') + toggle('urls','Include URLs') : ''}
      <p>Files and clipboard copies are outside Activity encryption and deletion. URLs may reveal your search. Review before sharing.</p>
      <button>Prepare preview</button>
      </form>
      <div id="output" hidden><p id="size"></p><label>Preview<textarea readonly spellcheck="false"></textarea></label>
      <div class="actions"><button id="download">Download</button><button id="copy">Copy</button>${secondary('discard','Discard preview')}</div></div>
    </details>
    <h3 tabindex="-1" id="list-heading">${category}</h3>
    <div id="rows"></div><div class="actions">${secondary('prev','Previous')}${secondary('next','Next')}</div>`;
}
