const test = require('node:test');
const assert = require('node:assert/strict');
const C = require('../core.js');

test('local calendar arithmetic crosses month and year boundaries', () => {
  assert.equal(C.addDays('2026-12-31', 1), '2027-01-01');
  assert.equal(C.addDays('2027-03-01', -1), '2027-02-28');
});
test('import splits sentences and retains unpunctuated final lines', () => {
  assert.deepEqual(C.splitLines('Hello world. How are you?\nA new day').map(x => x[0]), ['Hello world.', 'How are you?', 'A new day']);
});
test('review intervals advance and forgotten cards remain due today', () => {
  const card = { word:'quiet', stage:0, due:'2026-12-30' };
  const next = C.reviewCard(card, 'good', '2026-12-30');
  assert.equal(next.due, '2026-12-31');
  assert.equal(C.reviewCard(next, 'good', '2026-12-31').due, '2027-01-03');
  assert.equal(C.reviewCard(next, 'again', '2026-12-31').due, '2026-12-31');
});
test('streak allows today to be unfinished', () => {
  assert.equal(C.streak({'2026-12-29':['a'], '2026-12-28':['b']}, '2026-12-30'), 2);
  assert.equal(C.streak({}, '2026-12-30'), 0);
});
test('all sample lessons have valid quizzes', () => {
  for (const l of C.lessons) {
    assert.ok(l.lines.length && l.lines.every(x => x[0] && x[1]));
    assert.ok(l.quiz.every(q => q[2] >= 0 && q[2] < q[1].length));
  }
});
