// Fastest Top-10 Word Frequency Sprint in Node.
//
// Reads the only file in the input directory (MAKEFUN_INPUT_DIR, else /input):
// lowercase ASCII words separated by whitespace. Writes the top 10 most
// frequent words to <output>/<id>.out (MAKEFUN_OUTPUT_DIR, else /output), one
// per line as '<word> <count>', count descending then word ascending; fewer
// than 10 distinct words prints all of them.
//
// Speed notes: the input is scanned once as raw bytes. Words are hashed
// (FNV-1a over the bytes plus length) into an open-addressing table that
// stores only the first offset, length and count of each distinct word, so
// no string is allocated per token. Word strings are materialised only for
// the handful of candidates that can reach the top 10.

import { readdirSync, readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const inputDir = (process.env.MAKEFUN_INPUT_DIR || '').trim() || '/input';
const outputDir = (process.env.MAKEFUN_OUTPUT_DIR || '').trim() || '/output';

const inName = readdirSync(inputDir).find((n) => n.endsWith('.in'));
if (!inName) process.exit(0);
const id = inName.slice(0, -3);
const buf = readFileSync(join(inputDir, inName));
const n = buf.length;

// Open-addressing hash table over word bytes. Sized from the input length
// so big streams rarely rehash: distinct words are at most tokens, and a
// token plus its separator averages well over 8 bytes in these streams.
let cap = 1 << 15;
while (cap < (1 << 21) && cap * 8 < n) cap <<= 1;
let mask = cap - 1;
let starts = new Int32Array(cap).fill(-1); // offset of first occurrence
let lens = new Int32Array(cap);
let counts = new Int32Array(cap);
let distinct = 0;

function grow() {
  const oldStarts = starts, oldLens = lens, oldCounts = counts;
  cap <<= 1;
  mask = cap - 1;
  starts = new Int32Array(cap).fill(-1);
  lens = new Int32Array(cap);
  counts = new Int32Array(cap);
  for (let i = 0; i < oldStarts.length; i++) {
    const s = oldStarts[i];
    if (s < 0) continue;
    const len = oldLens[i];
    let h = 2166136261;
    for (let j = s; j < s + len; j++) h = Math.imul(h ^ buf[j], 16777619);
    h ^= len;
    let slot = h & mask;
    while (starts[slot] >= 0) slot = (slot + 1) & mask;
    starts[slot] = s;
    lens[slot] = len;
    counts[slot] = oldCounts[i];
  }
}

let i = 0;
while (i < n) {
  // Skip separators: anything that is not a lowercase letter.
  while (i < n && (buf[i] < 97 || buf[i] > 122)) i++;
  if (i >= n) break;
  const start = i;
  let h = 2166136261;
  while (i < n && buf[i] >= 97 && buf[i] <= 122) {
    h = Math.imul(h ^ buf[i], 16777619);
    i++;
  }
  const len = i - start;
  h ^= len;
  let slot = h & mask;
  for (;;) {
    const s = starts[slot];
    if (s < 0) {
      starts[slot] = start;
      lens[slot] = len;
      counts[slot] = 1;
      distinct++;
      if (distinct * 10 > cap * 7) grow();
      break;
    }
    if (lens[slot] === len) {
      let same = true;
      for (let j = 0; j < len; j++) {
        if (buf[s + j] !== buf[start + j]) { same = false; break; }
      }
      if (same) { counts[slot]++; break; }
    }
    slot = (slot + 1) & mask;
  }
}

// Collect distinct entries.
const entries = [];
for (let s = 0; s < cap; s++) {
  if (starts[s] >= 0) entries.push(s);
}

let picked;
if (entries.length <= 10) {
  picked = entries;
} else {
  // 10th-largest count via a fixed-size insertion list; candidates are
  // every entry at or above that count (ties broken lexicographically).
  const topCounts = new Int32Array(10);
  let filled = 0;
  for (const s of entries) {
    const c = counts[s];
    if (filled < 10 || c > topCounts[9]) {
      let k = Math.min(filled, 9);
      while (k > 0 && topCounts[k - 1] < c) { topCounts[k] = topCounts[k - 1]; k--; }
      topCounts[k] = c;
      if (filled < 10) filled++;
    }
  }
  const cutoff = topCounts[9];
  picked = entries.filter((s) => counts[s] >= cutoff);
}

const rows = picked.map((s) => ({
  word: buf.toString('latin1', starts[s], starts[s] + lens[s]),
  count: counts[s],
}));
rows.sort((a, b) => b.count - a.count || (a.word < b.word ? -1 : a.word > b.word ? 1 : 0));

mkdirSync(outputDir, { recursive: true });
writeFileSync(
  join(outputDir, id + '.out'),
  rows.slice(0, 10).map((r) => r.word + ' ' + r.count).join('\n') + (rows.length ? '\n' : ''),
);
