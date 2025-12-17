const fs = require('fs');
const path = require('path');

let BRANDS_CACHE = null;

function readPrefixFile() {
  if (BRANDS_CACHE) return BRANDS_CACHE;
  const file = path.resolve(__dirname, '..', 'prefixo-bandeira.md');
  const txt = fs.readFileSync(file, 'utf8');
  const lines = txt.split(/\r?\n/);

  const rows = [];
  for (const line of lines) {
    if (!line.trim().startsWith('|')) continue;
    if (line.includes(':---')) continue; // separator row
    // split into cells, ignore first empty cell before first |
    const parts = line.split('|').map(s => s.trim());
    if (parts.length < 4) continue;
    const bandeira = parts[1].replace(/\*\*/g, '').trim();
    const prefixo = parts[2].trim();
    const qt = parts[3].trim();
    if (!bandeira) continue;
    rows.push({ bandeira, prefixo, qt });
  }

  // parse rows into brand objects with expanded prefixes and lengths
  const brands = rows.map(r => {
    const prefixes = parsePrefixes(r.prefixo);
    const lengths = parseLengths(r.qt);
    return { name: r.bandeira, prefixes, lengths };
  });

  BRANDS_CACHE = brands;
  return brands;
}

function parsePrefixes(raw) {
  if (!raw) return [];
  // normalize separators: 'ou' -> ',', keep ranges with 'a'
  const s = raw.replace(/\bou\b/gi, ',').replace(/\s+/g, ' ');
  const tokens = s.split(',').map(t => t.trim()).filter(Boolean);
  const prefixes = [];
  for (const t of tokens) {
    // range like '51 a 55' or '2221 a 2720'
    const m = t.match(/^(\d+)\s*a\s*(\d+)$/i);
    if (m) {
      const start = parseInt(m[1], 10);
      const end = parseInt(m[2], 10);
      for (let i = start; i <= end; i++) prefixes.push(String(i));
      continue;
    }
    // single numeric token
    const num = t.match(/^(\d+)$/);
    if (num) prefixes.push(num[1]);
    // otherwise ignore non-numeric content
  }
  return prefixes;
}

function parseLengths(raw) {
  if (!raw) return [];
  const s = raw.replace(/\bou\b/gi, ',').replace(/\s+/g, ' ');
  const tokens = s.split(',').map(t => t.trim()).filter(Boolean);
  const lengths = new Set();
  for (const t of tokens) {
    const m = t.match(/^(\d+)\s*a\s*(\d+)$/i);
    if (m) {
      const start = parseInt(m[1], 10);
      const end = parseInt(m[2], 10);
      for (let i = start; i <= end; i++) lengths.add(i);
      continue;
    }
    const num = t.match(/^(\d+)$/);
    if (num) lengths.add(parseInt(num[1], 10));
  }
  return Array.from(lengths).sort((a,b)=>a-b);
}

function luhnCheck(cc) {
  const s = String(cc).replace(/\D/g, '');
  let sum = 0;
  let alt = false;
  for (let i = s.length - 1; i >= 0; i--) {
    let d = parseInt(s[i], 10);
    if (alt) {
      d *= 2;
      if (d > 9) d -= 9;
    }
    sum += d;
    alt = !alt;
  }
  return sum % 10 === 0;
}

function findBrandForNumber(cc) {
  const s = String(cc).replace(/\D/g, '');
  const brands = readPrefixFile();
  for (const brand of brands) {
    for (const p of brand.prefixes) {
      if (s.startsWith(p)) return { brand: brand.name, prefix: p, lengths: brand.lengths };
    }
  }
  return null;
}

function validateCard(input) {
  const cc = String(input).replace(/\s+/g, '');
  if (!/^[0-9]+$/.test(cc)) {
    return { ok: false, reason: 'invalid_characters' };
  }
  const luhn = luhnCheck(cc);
  const found = findBrandForNumber(cc);
  const len = cc.length;
  let validLength = null;
  let brandName = null;
  let matchedPrefix = null;
  let brandLengths = null;
  if (found) {
    brandName = found.brand;
    matchedPrefix = found.prefix;
    brandLengths = found.lengths;
    validLength = brandLengths.length === 0 ? null : brandLengths.includes(len);
  }

  const result = {
    ok: luhn && (found ? validLength === true : true),
    luhn,
    brand: brandName,
    matchedPrefix,
    length: len,
    validLength,
    brandLengths,
  };
  if (!luhn) result.reason = 'luhn_failed';
  else if (found && !validLength) result.reason = 'invalid_length_for_brand';
  else if (!found) result.reason = 'unknown_brand';
  else result.reason = 'ok';

  return result;
}

module.exports = { validateCard, readPrefixFile };
