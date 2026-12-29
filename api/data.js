const ExcelJS = require('exceljs');
const crypto = require('crypto');
const SHEETS = ['Students List V3','Project Titles Final V3','Attendance V3','Review UG V3','Review PG V3','External Marks Rubrics'];
const hash = s => crypto.createHash('sha256').update(String(s)).digest();

async function download(link) {
  let url = new URL(link.trim());
  const google = url.hostname === 'docs.google.com' && url.pathname.match(/\/spreadsheets\/d\/([\w-]+)/);
  if (google) url = new URL(`https://docs.google.com/spreadsheets/d/${google[1]}/export?format=xlsx`);
  else url.searchParams.set('download', '1');
  const jar = {};
  for (let i = 0; i < 8; i++) {
    const r = await fetch(url, { redirect: 'manual', headers: { cookie: Object.entries(jar).map(([k, v]) => k + '=' + v).join('; ') } });
    for (const c of r.headers.getSetCookie()) {
      const p = c.split(';')[0], at = p.indexOf('=');
      jar[p.slice(0, at)] = p.slice(at + 1);
    }
    if (r.status >= 300 && r.status < 400) { url = new URL(r.headers.get('location'), url); continue; }
    if (!r.ok) throw new Error('The sheet link returned ' + r.status);
    const buf = Buffer.from(await r.arrayBuffer());
    if (buf.subarray(0, 2).toString() !== 'PK') throw new Error('The link did not return an Excel file. Check that anyone with the link can view it.');
    return buf;
  }
  throw new Error('Too many redirects');
}

function show(cell, fill) {
  if (cell.isMerged && cell.master.address !== cell.address && !fill) return '';
  let v = cell.value;
  if (v && typeof v === 'object' && !(v instanceof Date)) {
    if ('formula' in v || 'sharedFormula' in v) v = v.result;
    else if (v.richText) v = v.richText.map(t => t.text).join('');
    else if ('text' in v) v = v.text;
  }
  if (v instanceof Date) return v.toISOString().slice(0, 10);
  if (v === null || v === undefined || typeof v === 'object') return '';
  if (typeof v === 'number') return String(Math.round(v * 100) / 100);
  return String(v).replace(/\S+@\S+|https?:\/\/\S+/g, '').trim();
}

async function parse(buf) {
  const wb = new ExcelJS.Workbook();
  await wb.xlsx.load(buf);
  const out = {};
  for (const name of SHEETS) {
    const ws = wb.getWorksheet(name);
    if (!ws) continue;
    let rows = [];
    for (let r = 1; r <= ws.rowCount; r++) {
      const row = [];
      for (let c = 1; c <= ws.columnCount; c++) row.push(show(ws.getCell(r, c), name === 'Project Titles Final V3'));
      rows.push(row);
    }
    // drop email columns and empty columns
    const keep = [...Array(ws.columnCount).keys()].filter(c =>
      !rows.some(r => /^(group )?e-?mail$/i.test(r[c])) && rows.some(r => r[c] !== ''));
    out[name] = rows.map(r => keep.map(c => r[c])).filter(r => r.some(x => x !== ''));
  }
  return out;
}

module.exports = async (req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  const { DASH_PASSWORD, SHEET_URL } = process.env;
  if (!DASH_PASSWORD || !SHEET_URL) return res.status(500).json({ error: 'Set SHEET_URL and DASH_PASSWORD in Vercel.' });
  if (!crypto.timingSafeEqual(hash(req.headers['x-password'] || ''), hash(DASH_PASSWORD)))
    return res.status(401).json({ error: 'Wrong password' });
  try { res.status(200).json(await parse(await download(SHEET_URL))); }
  catch (e) { res.status(502).json({ error: e.message }); }
};
module.exports.parse = parse;
