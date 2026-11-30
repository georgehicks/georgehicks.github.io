/* Couple Games — Pray Together. A short evening, about six minutes: be still, thank Him, name a weight each (and carry it for each other), a word from Scripture, a blessing over each other, Amen.
   Everything is spoken aloud to each other and to God; the phone only holds the place. Plain words, no scoring, nothing counted but the lantern at the end. Scripture is the Berean Standard
   Bible (public domain), taken from Bloom Scroll's text.js; Numbers 6:24-26 checked against bible.helloao.org. Prompts are written for this app. Pools never repeat until used up. */
(function (root) {
  'use strict';
  var K = root.CoupleKit;
  var THANKS = [
    'Thank God for one thing from today. Tiny counts.',
    'Thank God for something you saw in the other person today.',
    'Thank God for someone who made your week easier.',
    'Thank God for something you almost took for granted.',
    'Thank God for something He has brought you both through.',
    'Thank God for what is in the room with you right now: a roof, a bed, a meal.',
    'Thank God for something that made you laugh this week.',
    'Thank God for a way you have seen Him show up lately.',
    'Thank God for something about your home.',
    'Thank God for something still unfinished, because it is still in His hands.',
    'Thank God for a time you two got it right.',
    'Thank God for someone you love who is not in the room.'
  ];
  var WEIGHTS = [
    'What is weighing on you tonight? Say it plainly.',
    'What are you worried about that you have not said out loud yet?',
    'Where do you feel stretched thin?',
    'Who are you worried about?',
    'What are you afraid to hope for?',
    'What do you need more of from God right now?',
    'What do you keep carrying that was never yours to carry?'
  ];
  var VERSES = [
    { r: 'Psalm 46:10', t: '“Be still and know that I am God; I will be exalted among the nations, I will be exalted over the earth.”' },
    { r: '1 Peter 5:6-7', t: 'Humble yourselves, therefore, under God’s mighty hand, so that in due time He may exalt you. Cast all your anxiety on Him, because He cares for you.' },
    { r: 'Matthew 11:28-30', t: 'Come to Me, all you who are weary and burdened, and I will give you rest. Take My yoke upon you and learn from Me, for I am gentle and humble in heart, and you will find rest for your souls. For My yoke is easy and My burden is light.' },
    { r: 'Philippians 4:6-7', t: 'Be anxious for nothing, but in everything, by prayer and petition, with thanksgiving, present your requests to God. And the peace of God, which surpasses all understanding, will guard your hearts and your minds in Christ Jesus.' },
    { r: 'Isaiah 41:10', t: 'Do not fear, for I am with you; do not be afraid, for I am your God. I will strengthen you; I will surely help you; I will uphold you with My righteous right hand.' },
    { r: 'Lamentations 3:22-23', t: 'Because of the loving devotion of the LORD we are not consumed, for His mercies never fail. They are new every morning; great is Your faithfulness!' },
    { r: 'Zephaniah 3:17', t: 'The LORD your God is among you; He is mighty to save. He will rejoice over you with gladness; He will quiet you with His love; He will rejoice over you with singing.' },
    { r: 'John 14:27', t: 'Peace I leave with you; My peace I give to you. I do not give to you as the world gives. Do not let your hearts be troubled; do not be afraid.' },
    { r: 'Romans 15:13', t: 'Now may the God of hope fill you with all joy and peace as you believe in Him, so that you may overflow with hope by the power of the Holy Spirit.' },
    { r: 'Proverbs 3:5-6', t: 'Trust in the LORD with all your heart, and lean not on your own understanding; in all your ways acknowledge Him, and He will make your paths straight.' },
    { r: 'Psalm 4:8', t: 'I will lie down and sleep in peace, for You alone, O LORD, make me dwell in safety.' },
    { r: '1 Thessalonians 5:16-18', t: 'Rejoice at all times. Pray without ceasing. Give thanks in every circumstance, for this is God’s will for you in Christ Jesus.' }
  ];
  var BLESS = [
    { r: 'Numbers 6:24-26', t: 'May the LORD bless you and keep you; may the LORD cause His face to shine upon you and be gracious to you; may the LORD lift up His countenance toward you and give you peace.' },
    { t: 'May the Lord keep you tonight and meet you in the morning.' },
    { t: 'May you know, all the way down, that you are loved: by Him, and by me.' },
    { t: 'May He give you rest where you have been tired.' },
    { t: 'May He give you courage for tomorrow.' },
    { t: 'May He make you glad in what He has given you.' },
    { t: 'May He heal what hurts and finish what He has started in you.' },
    { t: 'May you hear Him say your name tonight.' }
  ];

  K.css('pray',
    '.pr{position:absolute;inset:0;display:flex;flex-direction:column;overflow:hidden;background:radial-gradient(circle at 50% 70%,#1d1a2e,#0a0b16)}.pr canvas{position:absolute;inset:0;pointer-events:none}' +
    '.pr-bd{position:relative;z-index:2;flex:1;min-height:0;display:flex;flex-direction:column;justify-content:center;gap:1rem;padding:1.2rem 1.5rem;text-align:center;overflow:auto}' +
    '.pr-k{font-size:.78rem;letter-spacing:.14em;text-transform:uppercase;color:var(--gold)}' +
    '.pr-t{font-family:var(--serif);font-size:1.45rem;line-height:1.42;color:var(--ink)}.pr-t.verse{font-size:1.25rem;font-style:italic}.pr-r{font-size:.9rem;color:var(--ink-muted);letter-spacing:.06em}' +
    '.pr-h{font-size:.95rem;color:var(--ink-muted);line-height:1.5}.pr-h .dot{margin-right:.3em}.pr-h b{font-weight:normal;color:var(--ink)}' +
    '.pr-ft{position:relative;z-index:2;display:flex;flex-direction:column;gap:.55rem;align-items:center;padding:.5rem 1.4rem calc(var(--bot) + 1.1rem)}' +
    '.pr-dots{display:flex;gap:.5rem}.pr-dots i{width:8px;height:8px;border-radius:50%;background:#2B3252}.pr-dots i.on{background:var(--gold);box-shadow:0 0 8px var(--gold)}.pr-dots i.past{background:#7A6A40}' +
    '.pr-go{width:100%;max-width:380px;min-height:52px;border-radius:15px;border:none;background:linear-gradient(180deg,#f6d38e,#e8b85c);color:#241a06;font-weight:600;font-size:1.08rem}.pr-go:disabled{opacity:.35}' +
    '.pr-orb{width:150px;height:150px;margin:.4rem auto;border-radius:50%;background:radial-gradient(circle at 50% 45%,#fff1c8,#f2c879 45%,rgba(242,200,121,0) 70%);animation:prB 10s ease-in-out infinite}' +
    '@keyframes prB{0%{transform:scale(.55);opacity:.7}40%{transform:scale(1.15);opacity:1}100%{transform:scale(.55);opacity:.7}}' +
    '.pr-br{font-family:var(--serif);font-style:italic;font-size:1.3rem;color:var(--gold);height:1.8rem}');

  function make(host, api) {
    var nm = api.names, wrap = K.el('div', 'pr'), cv = null, body = K.el('div', 'pr-bd'), ft = K.el('div', 'pr-ft'), steps = [], si = 0, stop = null, breathT = 0, brTimer = 0, lit = 0, first = Math.random() < 0.5 ? 'a' : 'b';
    host.appendChild(wrap); cv = K.canvas(wrap); wrap.appendChild(body); wrap.appendChild(ft);
    function pick(pool, key) {
      var seen = K.get('pr.' + key, []), fresh = pool.filter(function (_, i) { return seen.indexOf(i) < 0; }); if (!fresh.length) { seen = []; fresh = pool; }
      var item = fresh[K.ri(0, fresh.length - 1)]; seen.push(pool.indexOf(item)); K.set('pr.' + key, seen.slice(-pool.length)); return item;
    }
    function who(s, text) { return '<span class="dot ' + nm[s].cls + '"></span><b>' + nm[s].name + '</b>' + (text && !/^[.,]/.test(text) ? ' ' : '') + text; }
    function other(s) { return s === 'a' ? 'b' : 'a'; }
    function plan() {
      var a = first, b = other(a), v = pick(VERSES, 'v'), bl = pick(BLESS, 'b');
      steps = [
        { k: 'Be still', t: null, settle: true, h: 'Sit close. Put the phone down between you. Breathe with the light, and let the day go.' },
        { k: 'Thank Him', t: pick(THANKS, 't'), h: who(a, 'thanks Him first, aloud. Then ') + who(b, '. Then one more each.') },
        { k: 'What you’re carrying', t: pick(WEIGHTS, 'w'), h: who(a, 'says it first. ') + who(b, 'puts a hand on their shoulder and says: <i>“Lord, carry this for them.”</i> Then swap.') },
        { k: 'A word for tonight', t: v.t, r: v.r, verse: true, h: 'Read it slowly, one of you, then the other. Let it sit.' },
        { k: 'A blessing', t: bl.t, r: bl.r, verse: !!bl.r, h: who(b, 'says it over ') + who(a, '(a hand on the head or shoulder). Then swap, and say it again over ') + who(b, '.') },
        { k: 'Amen', t: 'Say what you want to say to Him, and finish with “Amen.” Together.', amen: true, h: 'When you have said it, light the lantern.' }
      ];
    }
    function render() {
      var s = steps[si]; body.innerHTML = ''; ft.innerHTML = ''; body.appendChild(K.el('div', 'pr-k', s.k)); clearInterval(brTimer); api.status(s.k);
      if (s.settle) {
        body.appendChild(K.el('div', 'pr-orb')); var br = K.el('div', 'pr-br', 'In…'); body.appendChild(br); body.appendChild(K.el('div', 'pr-h', s.h)); breathT = 0;
        brTimer = setInterval(function () { breathT += 0.25; var p = breathT % 10; br.textContent = p < 4 ? 'In…' : 'Out…'; }, 250);
      } else {
        body.appendChild(K.el('div', 'pr-t' + (s.verse ? ' verse' : ''), s.t.replace(/&/g, '&amp;').replace(/</g, '&lt;'))); if (s.r) body.appendChild(K.el('div', 'pr-r', s.r)); body.appendChild(K.el('div', 'pr-h', s.h));
      }
      var dots = K.el('div', 'pr-dots'); steps.forEach(function (_, i) { dots.appendChild(K.el('i', i === si ? 'on' : i < si ? 'past' : '')); }); ft.appendChild(dots);
      var go = K.btn('pr-go', s.amen ? 'Amen. Light the lantern' : s.settle ? 'We’re still' : 'Next', function () { if (s.amen) amen(); else { si++; render(); K.chime([392, 587.33], 0.18, 'sine'); } });
      if (s.settle) { go.disabled = true; setTimeout(function () { go.disabled = false; }, 12000); go.textContent = 'Breathe for a little first…'; setTimeout(function () { go.textContent = 'We’re still'; }, 12000); }
      ft.appendChild(go);
      api.flagItem(s.settle || s.amen ? null : { g: 'Pray Together', t: s.t, n: s.k + (s.r ? ' · ' + s.r : '') });
    }
    function amen() {
      api.flagItem(null);
      clearInterval(brTimer); K.bump('talked'); lit = 1; body.innerHTML = ''; ft.innerHTML = ''; api.status('Amen'); K.chime([392, 523.25, 659.25, 783.99, 1046.5], 0.22, 'sine');
      body.appendChild(K.el('div', 'pr-t', 'Amen.')); body.appendChild(K.el('div', 'pr-h', 'It’s in His hands. A lantern goes up over your oasis.'));
      ft.appendChild(K.btn('pr-go', 'Again another night', function () { first = other(first); lit = 0; si = 0; plan(); render(); })); ft.appendChild(K.btn('btn ghost', 'Home', api.close));
    }
    // the light: a candle for each of you that leans together, and at Amen they rise as one lantern
    var t0 = 0;
    function draw(dt, t) {
      if (!t0) t0 = t; var W = cv.W, H = cv.H, g = cv.ctx; g.clearRect(0, 0, W, H); var e = t - t0, prog = si / (steps.length - 1 || 1);
      var gap = W * (0.28 - 0.2 * prog); function flame(x, col, ph) {
        var y = H - 112, h = 34 + Math.sin(t * 7 + ph) * 3 + (lit ? 18 : 0), gl = g.createRadialGradient(x, y - 20, 2, x, y - 20, 90 + (lit ? 120 : 0)); gl.addColorStop(0, 'rgba(' + col + ',.38)'); gl.addColorStop(1, 'rgba(' + col + ',0)'); g.fillStyle = gl; g.fillRect(x - 220, y - 240, 440, 340);
        g.fillStyle = 'rgba(' + col + ',.95)'; g.beginPath(); g.moveTo(x - 7, y); g.quadraticCurveTo(x - 9 + Math.sin(t * 5 + ph) * 2, y - h * 0.6, x + Math.sin(t * 6 + ph) * 2, y - h); g.quadraticCurveTo(x + 9 + Math.sin(t * 5 + ph) * 2, y - h * 0.6, x + 7, y); g.fill();
        g.fillStyle = 'rgba(255,240,200,.95)'; g.beginPath(); g.ellipse(x, y - 8, 3, 9, 0, 0, 6.283); g.fill(); g.fillStyle = '#2a2236'; g.fillRect(x - 6, y, 12, 40);
      }
      flame(W / 2 - gap, '233,120,138', 0); flame(W / 2 + gap, '143,211,255', 2);
      if (lit) { lit += dt; var ly = H * 0.78 - lit * 70; if (ly > -80) { var lg = g.createRadialGradient(W / 2, ly, 4, W / 2, ly, 120); lg.addColorStop(0, 'rgba(255,214,130,.85)'); lg.addColorStop(1, 'rgba(255,214,130,0)'); g.fillStyle = lg; g.fillRect(W / 2 - 130, ly - 130, 260, 260); g.fillStyle = '#ffd37a'; g.beginPath(); g.roundRect ? g.roundRect(W / 2 - 14, ly - 20, 28, 40, 8) : g.rect(W / 2 - 14, ly - 20, 28, 40); g.fill(); } }
    }
    plan(); render(); stop = K.loop(draw);
    return { stop: function () { clearInterval(brTimer); if (stop) stop(); }, resize: function () { cv.size(); } };
  }

  root.CouplePray = { id: 'pray', title: 'Pray Together', blurb: 'A short evening: thanks, a burden each, a blessing.', music: 'calm', make: make };
})(window);
