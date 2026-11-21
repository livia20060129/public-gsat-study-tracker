import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { parseCalendarTask } from '../src/calendar/calendarBridge.ts';
import { BIOLOGY_MASTERY_UPPER_PAGE_MAP, BIOLOGY_MASTERY_UPPER_TITLE, biologyMasteryUpperPageText } from '../src/data/naturalMaterialPageMaps.ts';
import { LECTURE_IDENTIFIERS, lectureIdentifierMatch } from '../src/data/lecturePageMaps.ts';
import { builtInMaterialCatalog, materialProgressRows } from '../src/study/materialProgress.ts';

test('Biology Mastery keeps the photographed nineteen sections and four progress topics', () => {
  const catalog = builtInMaterialCatalog().find(material => material.match.material === BIOLOGY_MASTERY_UPPER_TITLE)!;
  assert.ok(catalog);
  assert.equal(catalog.subject, '生物');
  assert.equal(catalog.total, 279);
  assert.equal(catalog.sections.length, 19);
  assert.equal(BIOLOGY_MASTERY_UPPER_PAGE_MAP[0][0], 4);
  assert.equal(BIOLOGY_MASTERY_UPPER_PAGE_MAP.at(-1)![1], 279);
  assert.match(biologyMasteryUpperPageText(204, 205), /核酸的構造/);
  assert.match(biologyMasteryUpperPageText(204, 205), /DNA的構造與複製/);
  assert.doesNotMatch(biologyMasteryUpperPageText(1, 3), /要點一/);
  const row = materialProgressRows([]).find(material => material.id === catalog.id)!;
  assert.equal(row.segments.length, 4);
});

test('the biology identifier and prompt import a Calendar event without requiring a recognized heading', () => {
  const identifier = LECTURE_IDENTIFIERS.biologyMasteryUpper + '-20261122-CELLS';
  assert.deepEqual(lectureIdentifierMatch(identifier), { kind: 'natural', subject: '生物', material: BIOLOGY_MASTERY_UPPER_TITLE });
  const task = parseCalendarTask({ event_key: 'primary:biology', source_event_id: 'biology', calendar_id: 'primary',
    event_date: '2026-11-22', title: '細胞複習', category: 'other',
    description: `【頁碼範圍】204–205\n【識別碼】${identifier}` });
  assert.equal(task.kind, 'natural');
  if (task.kind !== 'natural') return;
  assert.equal(task.subject, '生物');
  assert.equal(task.material, BIOLOGY_MASTERY_UPPER_TITLE);
  assert.equal(task.startPage, 204);
  assert.equal(task.endPage, 205);
  const prompt = readFileSync(new URL('../public/gpt.prompt.html', import.meta.url), 'utf8');
  assert.ok(prompt.includes(BIOLOGY_MASTERY_UPPER_TITLE));
  assert.ok(prompt.includes(LECTURE_IDENTIFIERS.biologyMasteryUpper));
  assert.match(prompt, /p\.263–279/);
});

test('the web upgrade keeps public translation, project identity and legacy protections without native dependencies', () => {
  const root = new URL('../', import.meta.url);
  const pkg = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
  assert.equal(pkg.dependencies.pako, '3.0.2');
  assert.doesNotMatch(JSON.stringify(pkg), /capacitor|build:native|native:sync/);
  const runtime = readFileSync(new URL('src/legacy-app.ts', root), 'utf8');
  assert.match(runtime, /saveGoogleLoginDraft/);
  assert.doesNotMatch(runtime, /from ['"].*native\//);
  const vocabulary = readFileSync(new URL('src/vocabulary-review-page.ts', root), 'utf8');
  assert.match(vocabulary, /CloudTranslationPreview/);
  assert.match(vocabulary, /每月 5,000 字元/);
  const summary = readFileSync(new URL('src/learning-summary-page.ts', root), 'utf8');
  assert.match(summary, /overlay\.inert = true/);
  assert.match(summary, /summary-natural-subject-name/);
});
