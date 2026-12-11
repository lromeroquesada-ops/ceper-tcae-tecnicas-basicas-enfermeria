/* Lógica independiente del DOM. Sin dependencias ni servicios externos. */
(function (root) {
  'use strict';
  const VERSION = 1;
  function shuffle(items, random = Math.random) {
    const result = items.slice();
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
  function fresh() { return {version: VERSION, records: {}, active: null, fontSize: 18, contrast: false}; }
  function recordAnswer(state, id, correct, now = Date.now()) {
    const prior = state.records[id] || {attempts: 0, correct: 0};
    state.records[id] = {attempts: prior.attempts + 1, correct: prior.correct + Number(correct), lastCorrect: correct, lastAt: now};
  }
  function statistics(state, ids) {
    let mastered = 0, pending = 0, attempts = 0, correct = 0;
    ids.forEach(id => {
      const r = state.records[id];
      if (!r) return;
      attempts += r.attempts; correct += r.correct;
      if (r.lastCorrect) mastered++; else pending++;
    });
    return {mastered, pending, attempts, correct, accuracy: attempts ? Math.round(correct / attempts * 100) : 0};
  }
  function balanced(questions, units, count = 50, random = Math.random) {
    if (count < units.length || count > questions.length) throw new Error('Tamaño de simulacro inválido');
    const extraUnits = new Set(shuffle(units.map(u => u.id), random).slice(0, count % units.length));
    const base = Math.floor(count / units.length);
    const result = [];
    units.forEach(u => {
      const group = shuffle(questions.filter(q => q.unit === u.id), random);
      const n = base + Number(extraUnits.has(u.id));
      if (group.length < n) throw new Error('Banco insuficiente');
      result.push(...group.slice(0, n).map(q => q.id));
    });
    return shuffle(result, random);
  }
  function createSession(mode, title, ids, random = Math.random) {
    const targetIds = shuffle([...new Set(ids)], random);
    if (!targetIds.length) throw new Error('No hay preguntas');
    return {mode, title, targetIds, queue: targetIds.slice(), position: 0, responses: [], order: shuffle([0,1,2,3], random), choice: null, startedAt: Date.now()};
  }
  function answerSession(state, questionsById, option, random = Math.random) {
    const s = state.active;
    if (!s || s.choice !== null || !Number.isInteger(option) || option < 0 || option > 3) return null;
    const id = s.queue[s.position], q = questionsById[id];
    if (!q) return null;
    const correct = option === q.answer;
    s.choice = option;
    s.responses.push({id, correct});
    recordAnswer(state, id, correct);
    if (s.mode === 'review' && !correct) s.queue.push(id);
    return correct;
  }
  function advance(state, random = Math.random) {
    const s = state.active;
    if (!s || s.choice === null) return false;
    s.position++;
    s.choice = null;
    s.order = shuffle([0,1,2,3], random);
    return s.position >= s.queue.length;
  }
  function sanitize(raw, questionsById) {
    const result = fresh();
    if (!raw || typeof raw !== 'object' || raw.version !== VERSION) return result;
    result.fontSize = [16,18,20,22,24,26].includes(raw.fontSize) ? raw.fontSize : 18;
    result.contrast = raw.contrast === true;
    if (raw.records && typeof raw.records === 'object') Object.keys(questionsById).forEach(id => {
      const r = raw.records[id];
      if (r && Number.isSafeInteger(r.attempts) && r.attempts > 0 && Number.isSafeInteger(r.correct) && r.correct >= 0 && r.correct <= r.attempts && typeof r.lastCorrect === 'boolean' && (r.lastCorrect ? r.correct > 0 : r.correct < r.attempts)) {
        result.records[id] = {attempts: r.attempts, correct: r.correct, lastCorrect: r.lastCorrect, lastAt: Number.isFinite(r.lastAt) ? r.lastAt : 0};
      }
    });
    const s = raw.active;
    if (s && ['global','exam','unit','review'].includes(s.mode) && typeof s.title === 'string' && Array.isArray(s.targetIds) && s.targetIds.length && s.targetIds.length <= Object.keys(questionsById).length && new Set(s.targetIds).size === s.targetIds.length && s.targetIds.every(id => Object.hasOwn(questionsById, id)) && Array.isArray(s.queue) && s.queue.length >= s.targetIds.length && s.queue.length <= 50000 && s.queue.every(id => s.targetIds.includes(id)) && Number.isInteger(s.position) && s.position >= 0 && s.position <= s.queue.length && (s.choice === null || [0,1,2,3].includes(s.choice)) && Array.isArray(s.order) && s.order.length === 4 && new Set(s.order).size === 4 && s.order.every(n => [0,1,2,3].includes(n)) && Array.isArray(s.responses) && s.responses.length === s.position + Number(s.choice !== null) && s.responses.every((r,i) => r && r.id === s.queue[i] && typeof r.correct === 'boolean') && (s.mode === 'review' || new Set(s.queue).size === s.queue.length)) {
      result.active = {mode:s.mode, title:s.title.slice(0,200), targetIds:s.targetIds.slice(), queue:s.queue.slice(), position:s.position, responses:s.responses.map(r=>({id:r.id,correct:r.correct})), order:s.order.slice(), choice:s.choice, startedAt:Number.isFinite(s.startedAt)?s.startedAt:Date.now()};
    }
    return result;
  }
  root.CeperCore = {VERSION, shuffle, fresh, recordAnswer, statistics, balanced, createSession, answerSession, advance, sanitize};
})(globalThis);
