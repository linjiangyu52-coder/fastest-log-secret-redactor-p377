import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

// Fastest log secret redactor.
//
// The input is read as latin1 so every byte maps to one character and
// non-sensitive bytes (including UTF-8 sequences) pass through untouched.
// All three patterns only name ASCII characters, so byte-wise scanning
// gives exactly the same result as the reference regexes on the text.
//
// Pass order is the brief's order: keys, then emails, then cards.
// The key and email passes are hand-written anchored scans (searching
// for "k_" / "@" with indexOf) because the email regex backtracks
// heavily on log text; the card pass keeps the native regex, which
// beats a JS digit scan. Each pass reproduces its regex exactly:
// greedy runs, leftmost match, resume after the match end.

// Character-class tables indexed by byte value.
const keyOk = new Uint8Array(256); // [A-Za-z0-9_-]
const leftOk = new Uint8Array(256); // email local part [A-Za-z0-9._%+-]
const domOk = new Uint8Array(256); // email domain [A-Za-z0-9.-]
const alpha = new Uint8Array(256); // [A-Za-z]
for (let c = 48; c <= 57; c++) keyOk[c] = leftOk[c] = domOk[c] = 1;
for (let c = 65; c <= 90; c++) keyOk[c] = leftOk[c] = domOk[c] = alpha[c] = 1;
for (let c = 97; c <= 122; c++) keyOk[c] = leftOk[c] = domOk[c] = alpha[c] = 1;
keyOk[95] = keyOk[45] = 1; // _ -
leftOk[46] = leftOk[95] = leftOk[37] = leftOk[43] = leftOk[45] = 1; // . _ % + -
domOk[46] = domOk[45] = 1; // . -

// (1) /(sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g -> [KEY]
// Every alternative ends in "k_", so anchor the search on that.
function redactKeys(s) {
  let parts = null;
  let last = 0;
  let i = 0;
  const n = s.length;
  while (true) {
    const k = s.indexOf('k_', i);
    if (k < 0) break;
    let start = -1;
    if (k >= 1 && (s[k - 1] === 's' || s[k - 1] === 'p')) start = k - 1;
    else if (k >= 2 && s[k - 2] === 'm' && s[k - 1] === 'f') start = k - 2;
    if (start < last) {
      i = k + 2;
      continue;
    }
    let end = k + 2;
    while (end < n && keyOk[s.charCodeAt(end)]) end++;
    if (end - k < 14) {
      // Fewer than 12 key characters; any inner "k_" has even fewer.
      i = k + 2;
      continue;
    }
    if (!parts) parts = [];
    parts.push(s.slice(last, start), '[KEY]');
    last = end;
    i = end;
  }
  if (!parts) return s;
  parts.push(s.slice(last));
  return parts.join('');
}

// (2) /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g -> [EMAIL]
// Anchor on "@": expand the local part left (greedy, longest wins) and
// the domain run right, then take the rightmost dot that the regex's
// backtracking would settle on: a dot with a non-empty domain part
// before it and at least two letters after it. The match ends after
// that letter run, exactly where the regex stops.
function redactEmails(s) {
  let parts = null;
  let last = 0;
  let i = 0;
  const n = s.length;
  while (true) {
    const at = s.indexOf('@', i);
    if (at < 0) break;
    let start = at;
    while (start > last && leftOk[s.charCodeAt(start - 1)]) start--;
    if (start === at) {
      i = at + 1;
      continue;
    }
    let runEnd = at + 1;
    while (runEnd < n && domOk[s.charCodeAt(runEnd)]) runEnd++;
    let end = -1;
    for (let d = runEnd - 1; d > at + 1; d--) {
      if (s.charCodeAt(d) !== 46) continue; // '.'
      let letterEnd = d + 1;
      while (letterEnd < runEnd && alpha[s.charCodeAt(letterEnd)]) letterEnd++;
      if (letterEnd - d >= 3) {
        end = letterEnd;
        break;
      }
    }
    if (end < 0) {
      i = at + 1;
      continue;
    }
    if (!parts) parts = [];
    parts.push(s.slice(last, start), '[EMAIL]');
    last = end;
    i = end;
  }
  if (!parts) return s;
  parts.push(s.slice(last));
  return parts.join('');
}

const inDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const name = readdirSync(inDir).find((entry) => entry.endsWith('.in'));
const text = readFileSync(join(inDir, name), 'latin1');

// (3) /\b(?:\d{4}[- ]?){3}\d{4}\b/g -> [CARD]
const out = redactEmails(redactKeys(text)).replace(
  /\b(?:\d{4}[- ]?){3}\d{4}\b/g,
  '[CARD]',
);
writeFileSync(join(outDir, name.slice(0, -3) + '.out'), out, 'latin1');