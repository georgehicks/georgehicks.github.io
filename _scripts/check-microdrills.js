// Content check for MicroDrills. Run from the repo root:
//   /System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc _scripts/check-microdrills.js
const base = 'MicroDrills/';
const html = readFile(base + 'index.html'), sw = readFile(base + 'sw.js');
const files = [...html.matchAll(/<script src="([^"]+)"/g)].map(m => m[1]).filter(f => f !== 'app.js');
const src = files.map(f => readFile(base + f)).join('\n;\n');
const [TOPICS, SETS, GLOSS, GLOSS_SKIP] = new Function(src + '\nreturn [TOPICS, SETS, GLOSS, GLOSS_SKIP];')();
let bad = 0; const fail = m => { bad++; print('FAIL ' + m); };
// capitals that are words or code, not acronyms
const WORDS = ['HOST', 'PROMPT', 'SERVERS', 'RETRIEVAL', 'GENERATION', 'RECALL', 'RECOGNITION', 'UNDO', 'GET', 'PUT', 'POST', 'DELETE', 'SELECT', 'WHERE', 'FROM', 'OR', 'AND', 'IN', 'FOR', 'UPDATE', 'SET', 'BEGIN', 'COMMIT', 'ROLLBACK', 'INSERT', 'ORDER', 'BY', 'COPY', 'RUN', 'CMD', 'HEAD', 'SYN', 'ACK', 'DATABASE_URL', 'YAML', 'NOT', 'TTL', 'SHA', 'ORM', 'ORMs', 'AI', 'OFF'];
const unknown = {};
const loaded = f => sw.includes("'./" + f + "'") || fail(f + ' missing from sw.js ASSETS');
files.forEach(loaded);
const ids = {};
SETS.forEach(s => {
  if (ids[s.id]) fail('duplicate id ' + s.id); ids[s.id] = 1;
  if (!TOPICS.some(t => t.id === s.topic)) fail(s.id + ': unknown topic ' + s.topic);
  s.cards.forEach((c, i) => {
    const n = `${s.id} card ${i + 1}`;
    ['t', 'key', 'say', 'trap'].forEach(k => c[k] || fail(n + ' missing ' + k));
    const out = c.draw();
    if (/undefined|NaN|\[object/.test(out)) fail(n + ': broken drawing');
    const used = [...out.matchAll(/data-[su]="(\d+)"/g)].map(m => +m[1]);
    if (Math.max(1, ...used) > c.steps.length) fail(n + ': drawing uses a step with no caption');
    const words = [c.t, ...c.steps, c.key, c.say, c.trap, out.replace(/<[^>]+>/g, ' ')].join(' ');
    (words.match(/\b[A-Z][A-Z0-9]+\b/g) || []).forEach(w => { if (!GLOSS[w] && !GLOSS_SKIP.includes(w) && !WORDS.includes(w) && !/^[SH]\d|^E\d/.test(w)) unknown[w] = n; });
  });
  s.quiz.forEach((q, i) => { if (q.a.length < 3 || !q.why) fail(s.id + ' quiz ' + (i + 1)); });
});
Object.keys(unknown).forEach(w => print(`NOTE ${w} (${unknown[w]}) is not in GLOSS: spell it out, or add it to the word list`));
print(`${SETS.length} sets, ${SETS.reduce((a, s) => a + s.cards.length, 0)} cards, ${SETS.reduce((a, s) => a + s.quiz.length, 0)} questions, ${bad} failures`);
