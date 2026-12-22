import test from 'node:test';
import assert from 'node:assert/strict';
import { club, process, projects, timeline, nav } from '../src/lib/content.ts';

test('engineering project process preserves its five ordered stages', () => {
  assert.deepEqual(process.map(({ title }) => title), ['Concept', 'Training', 'Design', 'Build', 'Evaluation']);
});
test('every project has a unique ID, summary and documented specifications', () => {
  assert.equal(new Set(projects.map(p => p.id)).size, projects.length);
  for (const { id, name, blurb, specs } of projects) {
    assert.ok(id && name && blurb && specs.length);
    for (const [label, value] of specs) assert.ok(label && value);
  }
});
test('project timeline and navigation identifiers are consistent', () => {
  assert.equal(new Set(timeline.map(t => t.phase)).size, timeline.length);
  for (let i=1; i<timeline.length; i++) assert.ok(Date.parse(timeline[i].due) >= Date.parse(timeline[i-1].due));
  assert.equal(new Set(nav.map(n => n.id)).size, nav.length);
  assert.match(club.discord, /^https:\/\/discord\.gg\//);
});
