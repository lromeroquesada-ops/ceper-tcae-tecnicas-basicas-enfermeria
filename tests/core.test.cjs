const fs = require('node:fs');
const path = require('node:path');
const assert = require('node:assert/strict');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
vm.runInThisContext(fs.readFileSync(path.join(root, 'core.js'), 'utf8'));
const C = globalThis.CeperCore;
const bank = JSON.parse(fs.readFileSync(path.join(root, 'question-bank.json'), 'utf8'));
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const inline = JSON.parse(html.match(/<script type="application\/json" id="question-bank">(.*?)<\/script>/s)[1]);
assert.deepEqual(inline, bank);
assert.equal(bank.questions.length, 500);
assert.equal(bank.units.length, 25);
assert.equal(new Set(bank.questions.map(q => q.id)).size, 500);
assert.equal(new Set(bank.questions.map(q => q.prompt)).size, 500);
const questions = Object.fromEntries(bank.questions.map(q => [q.id, q]));
for (const q of bank.questions) {
  assert(bank.units.some(u => u.id === q.unit));
  assert.equal(q.options.length, 4);
  assert.equal(new Set(q.options).size, 4);
  assert(Number.isInteger(q.answer) && q.answer >= 0 && q.answer < 4);
  assert(q.explanation.length > 35);
}
for (const u of bank.units) assert.equal(bank.questions.filter(q => q.unit === u.id).length, u.count);
for (let run = 0; run < 150; run++) {
  const exam = C.balanced(bank.questions, bank.units);
  assert.equal(exam.length, 50);
  assert.equal(new Set(exam).size, 50);
  for (const u of bank.units) assert.equal(exam.filter(id => questions[id].unit === u.id).length, 2);
}
const state = C.fresh();
const id = bank.questions[0].id;
state.active = C.createSession('review', 'Repaso', [id]);
assert.equal(C.answerSession(state, questions, 1), false);
assert.equal(state.active.queue.length, 2);
assert.equal(C.answerSession(state, questions, 0), null);
C.advance(state);
assert.equal(C.answerSession(state, questions, 0), true);
assert.equal(C.statistics(state, [id]).pending, 0);
assert.equal(C.statistics(state, [id]).attempts, 2);
assert.equal(C.advance(state), true);
assert.deepEqual(C.sanitize(JSON.parse(JSON.stringify(state)), questions), state);
const globalState = C.fresh();
globalState.active = C.createSession('global', 'Global', bank.questions.map(q => q.id));
assert.equal(C.sanitize(globalState, questions).active.targetIds.length, 500);
assert(!html.includes('Promoción de la Salud'));
assert(html.includes('Creado por Luis Romero'));
console.log('PASS: banco, simulacro equilibrado, repaso y recuperación de progreso.');
