// Version 1. Project once before any presentation, file or clipboard serialization.
import { eventMessage } from '../logger.mjs';
import { history } from './database.mjs';

const criteria = ['title', 'issue', 'certification', 'companies', 'gradeMode', 'gradeMin',
  'gradeMax', 'priceMin', 'priceMax', 'includeForeign'];
const historyFields = ['schemaVersion', 'submittedAt', 'state', 'generationMs', ...criteria,
  'validationCodes', 'results', 'actions', 'overflow'];
const diagnosticFields = ['schemaVersion', 'occurredAt', 'severity', 'component', 'code',
  'message', 'release', 'dealerId', 'facts'];

function project(row, options) {
  const { id, correlationId, ...record } = row;
  if (options.personal) Object.assign(record, { id, correlationId });
  if (row.occurredAt) {
    record.message = eventMessage(row.code);
    return record;
  }
  if (!options.criteria) delete record.criteria;
  record.results = row.results.map(({ url, linkKey, companies, ...result }, index) => ({
    ...result, ...(options.criteria && companies ? { companies } : {}),
    ...(linkKey ? { linkKey: options.personal ? linkKey : index + 1 } : {}),
    ...(options.urls && url ? { url } : {}),
  }));
  if (!options.personal) record.actions = row.actions.map(({ timestamp, type, linkKey }) => ({
    timestamp, type, linkKey: row.results.findIndex(result => result.linkKey === linkKey) + 1,
  }));
  return record;
}

function cell(value) {
  const text = value == null ? '' : typeof value === 'string' ? value : JSON.stringify(value);
  const safe = /^\s*[=+\-@＝＋－＠\t\r\n]/u.test(text) ? "'" + text : text;
  return '"' + safe.replaceAll('"', '""') + '"';
}

const formats = {
  json: {
    type: 'application/json',
    start: meta => JSON.stringify(meta).slice(0, -1) + ',"records":[',
    row: (item, count) => (count ? ',' : '') + JSON.stringify(item),
    end: ']}',
  },
  csv: {
    type: 'text/csv',
    start: (_, fields) => fields.map(cell).join(',') + '\r\n',
    row: (item, _, fields) => fields.map(field => cell(criteria.includes(field)
      ? item.criteria?.[field] : item[field])).join(',') + '\r\n',
  },
  txt: {
    type: 'text/plain',
    start: (meta, _, options) => meta.format + ' · ' + meta.exportedAt + ' · ' +
      (options.personal ? 'Personal' : 'Sharing') + '\nCriteria ' +
      (meta.redaction.criteria ? 'included' : 'excluded') + ' · URLs ' +
      (meta.redaction.urls ? 'included' : 'excluded') + '\n\n',
    row: (item, index) => 'Record ' + (index + 1) + '\n' +
      Object.entries(item).filter(([, value]) => value !== undefined).map(([key, value]) => {
        const label = key === 'results' ? 'Dealer searches' :
          key[0].toUpperCase() + key.slice(1).replace(/[A-Z]/g, letter => ' ' + letter.toLowerCase());
        const text = JSON.stringify(value, null, 2).replace(/[\u007f-\u009f\u2028\u2029]/gu,
          c => '\\u' + c.charCodeAt().toString(16).padStart(4, '0'));
        return label + ': ' + text;
      }).join('\n') + '\n\n',
  },
};

export function serializer(category, format, options) {
  const codec = formats[format];
  const searches = category === history;
  const fields = [...(searches ? historyFields : diagnosticFields), 'id', 'correlationId'];
  const meta = { format: searches ? 'comic-finder-search-activity' : 'comic-finder-diagnostics',
    exportVersion: 1, exportedAt: new Date().toISOString(),
    redaction: { criteria: searches && options.criteria, urls: searches && options.urls } };
  const parts = [codec.start(meta, fields, options)];
  let count = 0;
  let chunk = '';
  return {
    filename: [meta.format, options.personal ? 'personal' : 'sharing',
      meta.exportedAt.replaceAll(':', '-')].join('-') + '.' + format,
    append(row) {
      chunk += codec.row(project(row, options), count++, fields);
      if (chunk.length >= 65536) {
        parts.push(new Blob([chunk]));
        chunk = '';
      }
    },
    finish: () => new Blob([...parts, chunk, codec.end ?? ''], { type: codec.type + ';charset=utf-8' }),
  };
}
