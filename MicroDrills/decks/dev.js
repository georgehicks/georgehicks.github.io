SETS.push({
  id: 'dev-cicd', topic: 'dev', title: 'CI/CD: from commit to users',
  blurb: 'Small batches, the pipeline, tests, and releasing without holding your breath.',
  cards: [
    {
      t: 'Integrate small and often', h: 250,
      steps: [
        'Work apart for weeks and the branches drift a long way from each other.',
        'Merging then is slow, risky and full of surprises.',
        'Merge small changes daily and every conflict stays small.',
      ],
      draw() {
        return D.line(16, 60, 344, 60, { c: 'blue', sw: 3 }) + D.text(30, 42, 'main', { c: 'blue', w: 700 })
          + D.path('M50 60 C80 130 130 140 270 130', { c: 'pink' }) + D.text(170, 150, 'three weeks alone', { c: 'pink', size: 12 })
          + D.arrow(270, 130, 306, 62, { c: 'red', s: 2 }) + D.circle(308, 60, 20, '💥', { c: 'red', s: 2, size: 18 })
          + D.line(16, 200, 344, 200, { c: 'blue', sw: 3, s: 3 })
          + [40, 98, 156, 214, 272].map(x => D.path(`M${x} 200 Q${x + 22} 236 ${x + 44} 200`, { c: 'green', s: 3 }) + D.circle(x + 44, 200, 6, '', { c: 'green', s: 3, fill: 0.9 })).join('')
          + D.text(180, 238, 'a merge every day or so', { c: 'green', s: 3, w: 700 });
      },
      key: 'Continuous integration is a habit first: small changes into a shared main, checked automatically.',
      say: 'A CI server alone is not CI. If branches live for weeks, integration is not continuous.',
      trap: '"We have a pipeline" does not mean "we integrate continuously".',
    },
    {
      t: 'The pipeline', h: 240,
      steps: [
        'Every push starts the same automated steps.',
        'Cheap checks run first, so mistakes come back within minutes.',
        'A failed step stops the line. A green run yields one versioned artifact.',
      ],
      draw() {
        const names = ['Commit', 'Lint', 'Test', 'Build'];
        // the dot goes first so the boxes hide it as it passes behind them
        let out = D.flow('M45 52 L315 52', { c: 'ink', r: 3, dur: 2.5 });
        names.forEach((s, i) => {
          out += D.box(8 + i * 90, 30, 74, 44, s, { c: i ? 'teal' : 'dim', size: 12 });
          if (i < 3) out += D.arrow(84 + i * 90, 52, 96 + i * 90, 52);
        });
        out += D.text(135, 96, 'seconds', { s: 2, c: 'dim', size: 12 }) + D.text(225, 96, 'minutes', { s: 2, c: 'dim', size: 12 }) + D.text(315, 96, 'longer', { s: 2, c: 'dim', size: 12 });
        out += D.arrow(135, 120, 335, 120, { c: 'amber', s: 2, label: 'cost of each step', ly: 16, tc: 'amber' });
        out += D.mark(225, 30, '✕', { s: 3, c: 'red' }) + D.text(225, 12, 'red = stop', { s: 3, c: 'red', size: 11 })
          + D.arrow(343, 76, 343, 172, { c: 'green', s: 3 })
          + D.box(190, 176, 160, 50, '📦 app 1.4.2', { c: 'green', s: 3, sub: 'built once' })
          + D.arrow(188, 201, 136, 201, { c: 'green', s: 3 })
          + D.box(10, 176, 124, 50, 'staging → prod', { c: 'line', s: 3, sub: 'same bytes', size: 12 });
        return out;
      },
      key: 'Fail fast, and build once: promote the same artifact through every environment.',
      say: 'Rebuilding per environment ships something you never tested. Configuration differs; the artifact does not.',
      trap: 'A flaky test teaches the team to ignore red. Fix it or quarantine it.',
    },
    {
      t: 'The test pyramid', h: 260,
      steps: [
        'Unit tests: many, fast, and precise about what broke.',
        'Integration tests: fewer, checking pieces together, like code with a real database.',
        'End-to-end tests: only a few, covering the journeys that must never break.',
      ],
      draw() {
        return D.path('M14 240 L66 170 H246 L298 240 Z', { c: 'green', fill: 'green', fo: 0.22 }) + D.text(156, 206, 'Unit\nthousands · milliseconds', { w: 700 })
          + D.path('M70 164 L113 106 H199 L242 164 Z', { c: 'amber', fill: 'amber', fo: 0.22, s: 2 }) + D.text(156, 138, 'Integration\nhundreds', { s: 2, w: 700, size: 12 })
          + D.path('M117 100 L156 30 L195 100 Z', { c: 'red', fill: 'red', fo: 0.22, s: 3 }) + D.text(156, 78, 'E2E\ntens', { s: 3, w: 700, size: 11 })
          + D.arrow(330, 236, 330, 36, { c: 'dim' }) + D.text(318, 20, 'slower, flakier', { size: 11, c: 'dim' })
          + D.text(310, 254, 'faster', { size: 11, c: 'dim' });
      },
      key: 'Push each check down to the cheapest level that can catch the bug.',
      say: 'The shape is a guide, not a law. UI-heavy apps often earn more from integration tests.',
      trap: 'High coverage is not high confidence if the assertions are weak.',
    },
    {
      t: 'Delivery or deployment?', h: 260,
      steps: [
        'Continuous integration: every change is merged and verified.',
        'Continuous delivery: every green build could ship, and a person presses the button.',
        'Continuous deployment: no button. Green goes to production by itself.',
      ],
      draw() {
        const lane = (y, name, s, c) => D.text(14, y - 28, name, { a: 'start', c, s, w: 800, size: 12 })
          + D.box(14, y - 14, 78, 36, 'merge', { c, s, size: 12 }) + D.arrow(94, y + 4, 116, y + 4, { s }) + D.box(118, y - 14, 78, 36, 'verify', { c, s, size: 12 });
        return lane(44, 'CI', 1, 'teal')
          + lane(130, 'Continuous delivery', 2, 'blue') + D.arrow(198, 134, 220, 134, { s: 2 })
          + D.box(222, 116, 60, 36, '👆', { c: 'amber', s: 2, size: 18, r: 18 }) + D.arrow(284, 134, 296, 134, { s: 2 })
          + D.box(298, 116, 54, 36, 'prod', { c: 'blue', s: 2, size: 12 })
          + lane(216, 'Continuous deployment', 3, 'green') + D.arrow(198, 220, 296, 220, { c: 'green', s: 3, label: 'automatic' })
          + D.flow('M198 220 L296 220', { c: 'green', s: 3, r: 3 }) + D.box(298, 202, 54, 36, 'prod', { c: 'green', s: 3, size: 12 });
      },
      key: 'The difference between the two "CD"s is one human gate.',
      say: 'I choose by risk, confidence in the tests and regulation, not by fashion.',
      trap: 'Saying "CD" without saying which one.',
    },
    {
      t: 'Release safely', h: 270,
      steps: [
        'Send the new version to a small slice of traffic first: a canary.',
        'Watch errors and latency. Healthy? Widen the slice.',
        'Unhealthy? Roll back fast. Feature flags also switch behaviour off with no deploy.',
      ],
      draw() {
        const bar = (y, pct, s, label) => D.box(14, y, 332, 34, '', { c: 'blue', s, fill: 0.35, r: 8 })
          + D.box(346 - 332 * pct, y, 332 * pct, 34, '', { c: 'green', s, fill: 0.7, r: 8 })
          + D.text(14, y - 11, label, { a: 'start', s, size: 12, c: 'dim' });
        return D.box(130, 8, 100, 34, 'Users', { c: 'ink' }) + D.arrow(180, 44, 180, 60)
          + bar(80, 0.07, 1, '95% v1 · 5% v2') + bar(142, 0.5, 2, 'metrics look good: 50 / 50')
          + D.box(14, 204, 156, 52, '↩ Roll back', { c: 'red', s: 3, sub: 'all traffic to v1' })
          + D.box(190, 204, 156, 52, 'Flag: OFF', { c: 'amber', s: 3, sub: 'no redeploy' });
      },
      key: 'Deploying is not releasing. Limit the blast radius and keep a quick way back.',
      say: 'Blue-green swaps whole environments, rolling replaces instances gradually, canary samples real traffic.',
      trap: 'Database changes are the hard part. Keep them backward compatible: expand, migrate, then contract.',
    },
  ],
  quiz: [
    { q: 'Tests pass in staging, then production gets a freshly built copy that fails. Root problem?',
      a: ['The artifact was rebuilt instead of promoted', 'Staging should have been skipped entirely', 'There were too few end-to-end tests'],
      why: 'What you tested and what you shipped were different things.' },
    { q: 'Every green build can ship, but someone clicks Release when ready. This is…',
      a: ['Continuous delivery', 'Continuous deployment', 'Neither: it is not CI/CD'],
      why: 'Deployment removes the click. Delivery keeps it.' },
    { q: 'You must rename a database column with no downtime. First step?',
      a: ['Add the new column and write to both', 'Rename it, then deploy the new code', 'Take the app offline while you deploy'],
      why: 'Expand first, so old and new code both keep working, and remove the old column last.' },
  ],
});

SETS.push({
  id: 'dev-git', topic: 'dev', title: 'Git: the shape underneath',
  blurb: 'Snapshots, pointers, merge vs rebase, and how to undo without fear.',
  cards: [
    {
      t: 'A commit is a snapshot', h: 230,
      steps: [
        'A commit is a snapshot of your whole project, plus a message and author.',
        'Each commit points back to its parent.',
        'That chain is your history. The ID is a hash of the content, so a commit cannot change quietly.',
      ],
      draw() {
        return [0, 1, 2].map(i => {
          const x = 20 + i * 122;
          return D.box(x, 44, 76, 92, '', { c: 'teal' }) + D.text(x + 38, 62, ['a1f', '7c2', 'e90'][i], { mono: true, w: 800 })
            + [0, 1, 2].map(j => D.box(x + 12, 76 + j * 17, 52, 12, '', { c: j === i ? 'amber' : 'line', r: 3, fill: 0.5 })).join('');
        }).join('')
          + D.arrow(140, 90, 100, 90, { c: 'ink', s: 2 }) + D.arrow(262, 90, 222, 90, { c: 'ink', s: 2 })
          + D.text(120, 170, 'parent', { s: 2, c: 'dim' }) + D.text(242, 170, 'parent', { s: 2, c: 'dim' })
          + D.text(180, 206, 'ID = hash(files + parent + message + …)', { s: 3, mono: true, c: 'amber', size: 12 });
      },
      key: 'History is a graph of snapshots, not a pile of diffs.',
      say: '"Editing" a commit really makes a new commit with a new hash.',
      trap: 'The diffs you read are computed between snapshots; they are not what is stored in a commit.',
    },
    {
      t: 'A branch is a movable label', h: 250,
      steps: [
        'A branch is just a name pointing at one commit.',
        'HEAD says which branch you are on.',
        'Commit, and that label moves forward. Creating a branch copies nothing.',
      ],
      draw() {
        const c = (x, l, s) => D.circle(x, 150, 22, l, { c: 'teal', s });
        return c(50, 'A') + c(130, 'B') + c(210, 'C') + D.arrow(108, 150, 74, 150) + D.arrow(188, 150, 154, 150)
          + D.box(180, 74, 60, 28, 'main', { c: 'blue', mono: true }) + D.arrow(210, 104, 210, 126, { c: 'blue' })
          + D.box(180, 196, 60, 28, 'fix', { c: 'pink', mono: true, u: 3 }) + D.arrow(210, 194, 210, 174, { c: 'pink', u: 3 })
          + D.box(180, 28, 60, 28, 'HEAD', { c: 'amber', s: 2, u: 3, mono: true }) + D.arrow(210, 58, 210, 72, { c: 'amber', s: 2, u: 3 })
          + c(290, 'D', 3) + D.arrow(268, 150, 234, 150, { s: 3 })
          + D.box(260, 196, 60, 28, 'fix', { c: 'pink', s: 3, mono: true }) + D.arrow(290, 194, 290, 174, { c: 'pink', s: 3 })
          + D.box(260, 74, 60, 28, 'HEAD', { c: 'amber', s: 3, mono: true }) + D.arrow(290, 104, 290, 126, { c: 'amber', s: 3 })
          + D.text(80, 224, 'main stays put', { c: 'blue', s: 3, size: 12 });
      },
      key: 'Branches are cheap pointers into the graph.',
      say: 'Deleting a merged branch removes a label, not the commits.',
      trap: '"Detached HEAD" only means HEAD points straight at a commit instead of a branch.',
    },
    {
      t: 'Merge or rebase', h: 260,
      steps: [
        'Two branches have each moved on from a shared commit.',
        'Merge joins them with a new commit that has two parents. Nothing is rewritten.',
        'Rebase replays your commits on top of main: a straight line, made of new commits.',
      ],
      draw() {
        const c = (x, y, l, col, o = {}) => D.circle(x, y, 20, l, { c: col, size: 12, ...o });
        const e = (a, b, x, y, o = {}) => D.arrow(a, b, x, y, o);
        return D.text(20, 40, 'main', { a: 'start', c: 'blue', mono: true }) + D.text(20, 222, 'feature', { a: 'start', c: 'pink', mono: true })
          + c(40, 90, 'A', 'blue') + c(110, 90, 'B', 'blue') + e(88, 90, 62, 90) + c(180, 90, 'C', 'blue') + e(158, 90, 132, 90)
          + c(110, 180, 'D', 'pink', { u: 3 }) + c(180, 180, 'E', 'pink', { u: 3 }) + e(97, 163, 53, 108, { u: 3 }) + e(158, 180, 132, 180, { u: 3 })
          + c(270, 90, 'M', 'green', { s: 2, u: 3 }) + e(248, 90, 202, 90, { s: 2, u: 3 }) + e(254, 103, 197, 166, { s: 2, u: 3 })
          + D.text(290, 134, 'two\nparents', { s: 2, u: 3, c: 'green', size: 12 })
          + c(250, 90, "D'", 'pink', { s: 3 }) + e(228, 90, 202, 90, { s: 3 }) + c(320, 90, "E'", 'pink', { s: 3 }) + e(298, 90, 272, 90, { s: 3 })
          + c(110, 180, 'D', 'line', { s: 3, dash: true }) + c(180, 180, 'E', 'line', { s: 3, dash: true })
          + D.text(270, 180, 'old copies,\nleft behind', { s: 3, c: 'faint', size: 12 });
      },
      key: 'Merge preserves what happened. Rebase rewrites it into a tidier story.',
      say: 'I rebase my own unshared work, and never rewrite history others have already pulled.',
      trap: 'A force-push to a shared branch can wipe out a teammate\'s commits.',
    },
    {
      t: 'Where your change lives', h: 250,
      steps: [
        'You edit files in the working directory.',
        'git add stages exactly what goes into the next commit.',
        'git commit saves it locally. git push shares it with the remote.',
      ],
      draw() {
        const place = (x, name, sub, c, s) => D.box(x, 80, 76, 76, name, { c, sub, s, size: 12 });
        return place(6, 'Working', 'your files', 'pink', 1)
          + place(98, 'Staging', 'next\ncommit', 'amber', 2) + place(190, 'Local\nrepo', 'history', 'teal', 3) + place(278, 'Remote', 'shared', 'blue', 3)
          + D.arrow(60, 74, 122, 74, { c: 'amber', s: 2, bend: -26, label: 'add', ly: -30, tc: 'amber', mono: true })
          + D.arrow(152, 74, 214, 74, { c: 'teal', s: 3, bend: -26, label: 'commit', ly: -30, tc: 'teal', mono: true })
          + D.arrow(244, 74, 306, 74, { c: 'blue', s: 3, bend: -26, label: 'push', ly: -30, tc: 'blue', mono: true })
          + D.arrow(316, 162, 40, 162, { c: 'dim', s: 3, bend: -44, dash: true }) + D.text(180, 200, 'pull', { s: 3, mono: true, c: 'dim' })
          + D.line(270, 66, 270, 176, { c: 'faint', s: 3, dash: true }) + D.text(266, 238, 'your machine │ shared', { s: 3, size: 11, c: 'faint' });
      },
      key: 'Local first: a commit is private until you push.',
      say: 'fetch downloads without touching your work. pull is a fetch followed by a merge or rebase.',
      trap: 'Committing is not backing up. Unpushed work lives on one machine.',
    },
    {
      t: 'Undo without fear', h: 270,
      steps: [
        'revert adds a new commit that cancels an old one: safe on shared history.',
        'reset moves your branch label back: fine for work nobody else has.',
        'Lost something you committed? reflog records where HEAD has been.',
      ],
      draw() {
        const c = (x, y, l, col, o = {}) => D.circle(x, y, 18, l, { c: col, size: 12, ...o });
        return D.text(14, 18, 'revert', { a: 'start', mono: true, c: 'green', w: 800 })
          + c(40, 52, 'A', 'teal') + c(100, 52, 'B', 'red') + c(160, 52, '−B', 'green') + D.arrow(80, 52, 60, 52) + D.arrow(140, 52, 120, 52)
          + D.text(262, 52, 'history grows', { c: 'dim', size: 12 })
          + D.text(14, 108, 'reset', { a: 'start', mono: true, c: 'amber', w: 800, s: 2 })
          + c(40, 142, 'A', 'teal', { s: 2 }) + c(100, 142, 'B', 'line', { s: 2, dash: true }) + D.arrow(80, 142, 60, 142, { s: 2 })
          + D.box(14, 172, 52, 24, 'main', { c: 'amber', s: 2, mono: true, size: 11 }) + D.arrow(40, 170, 40, 162, { c: 'amber', s: 2 })
          + D.text(262, 142, 'label moves back', { c: 'dim', size: 12, s: 2 })
          + D.box(110, 192, 236, 66, '', { c: 'blue', s: 3 })
          + D.text(122, 212, 'HEAD@{0} reset to A', { a: 'start', mono: true, size: 11, s: 3 })
          + D.text(122, 236, 'HEAD@{1} commit B  ←', { a: 'start', mono: true, size: 11, s: 3, c: 'blue' })
          + D.arrow(150, 190, 112, 158, { c: 'blue', s: 3 });
      },
      key: 'On shared history, add. On private history, rewrite if you like.',
      say: 'reset --hard also discards uncommitted changes, and reflog cannot bring those back.',
      trap: 'A secret committed and later removed is still in history. Rotate it.',
    },
  ],
  quiz: [
    { q: 'A bad commit is on main and others have already pulled it. Undo it with…',
      a: ['git revert', 'git reset --hard, then force-push', 'Deleting main and recreating it'],
      why: 'Revert adds a correction on top, so nobody\'s history is yanked away.' },
    { q: 'What does creating a branch cost?',
      a: ['Almost nothing: it is a pointer to a commit', 'A full copy of every file in the project', 'A copy of the entire commit history'],
      why: 'A branch is a name for one commit ID.' },
    { q: 'After a rebase your commits have new IDs. Why?',
      a: ['Their parent changed, so they are new commits', 'Git renumbers commits on a schedule', 'Rebase always changes the author'],
      why: 'The ID is computed from the content, and the parent is part of it.' },
  ],
});
