import { createHash } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { createInterface } from 'node:readline';
import { createGunzip } from 'node:zlib';

const [input, output, snapshot] = process.argv.slice(2);
if (!input || !output || !/^\d{4}-\d{2}-\d{2}$/.test(snapshot ?? '')) {
  throw new Error('Usage: node scripts/import-dutch-reference.mjs INPUT.jsonl.gz NEW_OUTPUT_DIRECTORY YYYY-MM-DD');
}

const sourceUrl = 'https://kaikki.org/dictionary/rawdata.html';
const license = 'CC-BY-SA-4.0';
const licenseUrl = 'https://creativecommons.org/licenses/by-sa/4.0/';
const attribution = 'English Wiktionary contributors, via Kaikki / Wiktextract';
const sha256 = data => createHash('sha256').update(data).digest('hex');
const clean = value => typeof value === 'string' ? value.normalize('NFC').trim().replace(/\s+/g, ' ') : '';
const stringList = value => Array.isArray(value) ? value.map(clean).filter(Boolean) : [];
const unsuitable = new Set(['form-of', 'alt-of', 'obsolete', 'abbreviation', 'misspelling', 'no-gloss']);

const raw = createReadStream(input);
const stream = input.endsWith('.gz') ? raw.pipe(createGunzip()) : raw;
if (stream !== raw) raw.on('error', error => stream.destroy(error));
const lines = createInterface({ input: stream, crlfDelay: Infinity });
const senses = new Map();
let lineNumber = 0;
for await (const line of lines) {
  lineNumber++;
  if (!line.trim()) continue;
  let item;
  try {
    item = JSON.parse(line);
  } catch {
    throw new Error(`Invalid JSON on line ${lineNumber}`);
  }
  if (item?.lang_code !== 'nl' || !Array.isArray(item.senses)) continue;
  const lemma = clean(item.word);
  const grammar = clean(item.pos);
  if (!lemma || !grammar) continue;

  const importedForms = (Array.isArray(item.forms) ? item.forms : []).flatMap(record => {
    const form = clean(record?.form);
    const tags = stringList(record?.tags);
    return form && form !== lemma && tags.length && !tags.some(tag =>
      ['table-tags', 'inflection-template', 'class', 'romanization', 'error-unrecognized-form'].includes(tag))
      ? [{ form, tags: [...new Set(tags)].sort() }] : [];
  });

  for (const sense of item.senses) {
    const tags = stringList(sense?.tags);
    if (tags.some(tag => unsuitable.has(tag)) || sense?.form_of?.length || sense?.alt_of?.length) continue;
    const gloss = stringList(sense?.glosses).at(-1);
    if (!gloss) continue;

    const id = `enwikt.nl.${sha256(JSON.stringify([lemma, grammar, gloss]))}`;
    const existing = senses.get(id);
    const byFormAndTags = new Map(
      [...(existing?.inflections ?? []), ...importedForms].map(form => [JSON.stringify(form), form]),
    );
    const inflections = [...byFormAndTags.keys()].sort().map(key => byFormAndTags.get(key));
    const nounPlurals = grammar === 'noun' ? inflections.filter(({ tags }) =>
      tags.includes('plural') && !tags.includes('diminutive')).map(({ form }) => form) : [];
    senses.set(id, {
      id, word: lemma, english: gloss, grammar,
      plural: [...new Set(nounPlurals)].join(' / '),
      forms: [...new Set(inflections.map(({ form }) => form))],
      inflections,
      example: '', translation: '', module: 'Dutch reference', status: 'reference',
      provenance: {
        edition: 'enwiktionary', snapshot, license, licenseUrl, attribution, sourceUrl,
        pageUrl: `https://en.wiktionary.org/wiki/${encodeURIComponent(lemma)}#Dutch`,
        historyUrl: `https://en.wiktionary.org/w/index.php?title=${encodeURIComponent(lemma)}&action=history`,
        changes: 'Filtered Dutch lemma senses and explicitly tagged forms, and normalised whitespace. Examples and audio omitted.',
      },
    });
  }
}

if (!senses.size) throw new Error('No eligible Dutch senses found. Check the source edition and snapshot.');
await mkdir(output);
const sorted = [...senses.values()].sort((a, b) => (a.id < b.id ? -1 : 1));
const shards = [];
const entriesPerShard = 500;
for (let offset = 0; offset < sorted.length; offset += entriesPerShard) {
  const entries = sorted.slice(offset, offset + entriesPerShard);
  const name = `dutch-reference-${String(shards.length + 1).padStart(3, '0')}.json`;
  const payload = JSON.stringify(entries) + '\n';
  await writeFile(join(output, name), payload, { flag: 'wx' });
  shards.push({ name, entries: entries.length, sizeBytes: Buffer.byteLength(payload), sha256: sha256(payload) });
}
await writeFile(join(output, 'manifest.json'), JSON.stringify({
  schemaVersion: 1, snapshot, language: 'nl', glossLanguage: 'en', entries: sorted.length,
  sourceUrl, attribution, license, licenseUrl, shards,
}, null, 2) + '\n', { flag: 'wx' });
console.log(`Prepared ${sorted.length} reference senses in ${shards.length} shards.`);
