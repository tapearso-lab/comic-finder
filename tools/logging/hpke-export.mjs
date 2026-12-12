// Synthetic redacted export serializers shared by the standalone HPKE probe.
export const formats = ['json', 'csv', 'txt'];

const historyFields = ['submittedAt', 'state', 'generationMs', 'validationCodes', 'results', 'actions', 'overflow'];
const diagnosticFields = ['occurredAt', 'severity', 'component', 'code', 'release', 'dealerId', 'facts'];

function plainCell(value) {
  return value == null ? '' : typeof value === 'string' ? value : JSON.stringify(value);
}

function csvCell(value) {
  const text = plainCell(value);
  const safe = /^[\s\uFEFF]*[=+\-@＝＋－＠\t\r\n]/u.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export function exportParts(format) {
  if (!formats.includes(format)) throw Error('Unsupported synthetic export format.');
  const parts = [];
  let fields;
  let written = false;
  function initialize(diagnostics) {
    fields = diagnostics ? diagnosticFields : historyFields;
    const category = diagnostics ? 'diagnostics' : 'search-activity';
    if (format === 'json') {
      const header = JSON.stringify({ format: 'comic-finder-' + category, exportVersion: 1,
        exportedAt: new Date().toISOString(), redaction: { criteria: false, urls: false } });
      parts.push(header.slice(0, -1) + ',"records":[');
    } else {
      parts.push(format === 'csv' ? fields.map(csvCell).join(',') + '\r\n' :
        'Comic Finder · ' + category + ' · Redacted\n\n');
    }
  }
  return {
    append(page) {
      if (!fields) initialize(Boolean(page[0]?.occurredAt));
      const chunk = format === 'json' ? (written ? ',' : '') + page.map(row => JSON.stringify(row)).join(',') :
        format === 'csv' ? page.map(row => fields.map(key => csvCell(row[key])).join(',')).join('\r\n') + '\r\n' :
        page.map(row => fields.filter(key => row[key] != null)
          .map(key => (['results', 'actions', 'facts'].includes(key) ? '  ' : '') +
            key + ' ' + JSON.stringify(row[key]).replace(/[\u007f-\u009f\u2028\u2029]/gu, char =>
              '\\u' + char.charCodeAt(0).toString(16).padStart(4, '0'))).join('\n')).join('\n\n') + '\n\n';
      written = true;
      parts.push(new Blob([chunk]));
      return chunk.length;
    },
    finish() {
      if (!fields) initialize(false);
      if (format === 'json') parts.push(']}');
      return new Blob(parts, { type: { json: 'application/json', csv: 'text/csv', txt: 'text/plain' }[format] });
    },
  };
}
