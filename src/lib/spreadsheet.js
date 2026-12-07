import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';

function xmlEscape(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function decodeXml(value) {
  return String(value ?? '')
    .replace(/&#(\d+);/g, (_, code) => String.fromCharCode(Number(code)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

function columnName(index) {
  let n = index;
  let name = '';
  while (n > 0) {
    const mod = (n - 1) % 26;
    name = String.fromCharCode(65 + mod) + name;
    n = Math.floor((n - 1) / 26);
  }
  return name;
}

function columnIndex(cellRef) {
  const letters = String(cellRef || '').match(/[A-Z]+/i)?.[0] || 'A';
  let n = 0;
  for (const char of letters.toUpperCase()) n = n * 26 + (char.charCodeAt(0) - 64);
  return n;
}

function sheetXml(rows) {
  const body = rows.map((row, rowIndex) => {
    const cells = row.map((value, cellIndex) => {
      const ref = `${columnName(cellIndex + 1)}${rowIndex + 1}`;
      return `<c r="${ref}" t="inlineStr"><is><t xml:space="preserve">${xmlEscape(value)}</t></is></c>`;
    }).join('');
    return `<row r="${rowIndex + 1}">${cells}</row>`;
  }).join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${body}</sheetData></worksheet>`;
}

export function writeWorkbook(sheets) {
  const usable = sheets.filter((sheet) => sheet?.name && Array.isArray(sheet.rows));
  const files = {
    '[Content_Types].xml': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  ${usable.map((_, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('\n')}
</Types>`),
    '_rels/.rels': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`),
    'xl/workbook.xml': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>${usable.map((sheet, i) => `<sheet name="${xmlEscape(sheet.name)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('')}</sheets>
</workbook>`),
    'xl/_rels/workbook.xml.rels': strToU8(`<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${usable.map((_, i) => `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('\n')}
</Relationships>`),
  };
  usable.forEach((sheet, i) => {
    files[`xl/worksheets/sheet${i + 1}.xml`] = strToU8(sheetXml(sheet.rows));
  });
  return zipSync(files, { level: 6 });
}

function textNodes(xml) {
  return [...String(xml).matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((match) => decodeXml(match[1])).join('');
}

function sharedStrings(xml) {
  if (!xml) return [];
  return [...xml.matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)].map((match) => textNodes(match[1]));
}

function parseSheet(xml, strings) {
  const rows = [];
  for (const rowMatch of String(xml || '').matchAll(/<row\b([^>]*)>([\s\S]*?)<\/row>/g)) {
    const line = [];
    for (const cellMatch of rowMatch[2].matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const attrs = cellMatch[1] || '';
      const body = cellMatch[2] || '';
      const ref = attrs.match(/\br="([^"]+)"/)?.[1] || '';
      const type = attrs.match(/\bt="([^"]+)"/)?.[1] || '';
      const index = columnIndex(ref) - 1;
      let value = '';
      if (type === 'inlineStr') value = textNodes(body);
      else if (type === 's') value = strings[Number(body.match(/<v>([\s\S]*?)<\/v>/)?.[1] || 0)] || '';
      else if (type === 'b') value = body.includes('>1<') || /<v>\s*1\s*<\/v>/.test(body) ? 'true' : 'false';
      else {
        const raw = body.match(/<v>([\s\S]*?)<\/v>/)?.[1];
        const inline = textNodes(body);
        value = raw != null ? decodeXml(raw) : inline;
      }
      while (line.length < index) line.push('');
      line[index] = value;
    }
    rows.push(line);
  }
  return rows;
}

export function readWorkbook(bytes) {
  const archive = unzipSync(bytes instanceof Uint8Array ? bytes : new Uint8Array(bytes));
  const read = (name) => {
    const file = archive[name] || archive[name.replaceAll('/', '\\')];
    return file ? strFromU8(file) : '';
  };
  const workbook = read('xl/workbook.xml');
  const rels = read('xl/_rels/workbook.xml.rels');
  const strings = sharedStrings(read('xl/sharedStrings.xml'));
  const attr = (source, name) => source.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`))?.[1] || '';
  const names = [...workbook.matchAll(/<sheet\b([^>]*)\/?>/g)];
  const targets = new Map([...rels.matchAll(/<Relationship\b([^>]*)\/?>/g)].map((match) => [
    attr(match[1], 'Id'),
    attr(match[1], 'Target').replace(/^\//, '').replace(/^xl\//, ''),
  ]));
  const sheets = names.map((match) => {
    const target = targets.get(attr(match[1], 'r:id')) || '';
    const path = target.startsWith('xl/') ? target : `xl/${target}`;
    return { name: decodeXml(attr(match[1], 'name')), rows: parseSheet(read(path), strings) };
  });
  if (!sheets.length) {
    const fallback = read('xl/worksheets/sheet1.xml');
    if (fallback) sheets.push({ name: 'Sheet1', rows: parseSheet(fallback, strings) });
  }
  return { sheets };
}
