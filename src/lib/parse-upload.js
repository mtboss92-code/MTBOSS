import { readWorkbook } from './spreadsheet.js';
import { assertUpload, isExampleRow, parseCsv, parseJsonRecords, recordsFromMatrix, templateModel } from './content-import.js';

function pickSheet(sheets, type) {
  const preferred = templateModel(type).dataSheet.toLowerCase();
  return sheets.find((sheet) => sheet.name.toLowerCase() === preferred)
    || sheets.find((sheet) => !['example', 'instructions'].includes(sheet.name.toLowerCase()))
    || null;
}

export function parseImportFile({ filename, mime, bytes, type = 'blog' }) {
  const checked = assertUpload({ filename, mime, bytes });
  if (!checked.ok) return checked;
  const skippedExamples = [];
  let records = [];
  if (checked.ext === 'csv') {
    records = recordsFromMatrix(parseCsv(Buffer.from(bytes).toString('utf8')));
  } else if (checked.ext === 'json') {
    const parsed = parseJsonRecords(Buffer.from(bytes).toString('utf8'));
    if (!parsed.ok) return parsed;
    records = parsed.records;
  } else {
    let workbook;
    try { workbook = readWorkbook(bytes); } catch { return { ok: false, error: 'The XLSX file could not be read.' }; }
    const sheet = pickSheet(workbook.sheets, type);
    if (!sheet) return { ok: false, error: 'The workbook does not contain a data sheet.' };
    records = recordsFromMatrix(sheet.rows);
  }
  const usable = [];
  for (const record of records) {
    if (isExampleRow(record)) skippedExamples.push(record);
    else usable.push(record);
  }
  if (usable.length > 200) return { ok: false, error: 'A file can contain at most 200 records.' };
  return { ok: true, records: usable, skippedExamples: skippedExamples.length };
}
