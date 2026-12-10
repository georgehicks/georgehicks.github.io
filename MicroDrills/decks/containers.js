SETS.push({
  id: 'box-basics', topic: 'containers', title: 'Containers: what they really are',
  blurb: 'Not a small virtual machine: a walled-off process built from layers.',
  cards: [
    {
      t: '"It works on my machine"', h: 260,
      steps: [
        'Your laptop and the server differ in versions and settings, and the app breaks.',
        'A container image packs the app together with the files and libraries it needs.',
        'The same image runs on your laptop, in CI and in production.',
      ],
      draw() {
        return D.box(14, 30, 150, 80, 'Your laptop', { c: 'blue', sub: 'Node 22\nlibssl 3' }) + D.box(196, 30, 150, 80, 'Server', { c: 'dim', sub: 'Node 18\nlibssl 1', u: 3 })
          + D.text(90, 132, 'works ✓', { c: 'green', w: 700 }) + D.text(270, 132, 'crashes ✕', { c: 'red', w: 700, u: 2 })
          + D.box(110, 146, 140, 66, '📦 image', { c: 'amber', s: 2, sub: 'app + Node 22\n+ libraries' })
          + D.box(196, 30, 150, 80, 'Server', { c: 'green', s: 3, sub: 'just runs\nthe image' })
          + D.arrow(146, 144, 146, 112, { c: 'amber', s: 3 }) + D.arrow(214, 144, 214, 112, { c: 'amber', s: 3 })
          + D.text(180, 240, 'ship the environment with the app', { s: 3, c: 'amber', w: 700 });
      },
      key: 'An image is the app plus its surroundings, frozen. A container is that image running.',
      say: 'Containers make environments reproducible, so what I test is what I deploy.',
      trap: 'Configuration and secrets do not belong inside the image. Supply them when it runs.',
    },
    {
      t: 'A process with walls', h: 270,
      steps: [
        'A virtual machine brings a whole guest operating system for each app.',
        'Containers share the host\'s kernel. Each is just a process, so it starts fast and stays small.',
        'The walls are two kernel features: namespaces limit what it sees, cgroups what it uses.',
      ],
      draw() {
        let out = D.text(90, 18, 'Virtual machines', { c: 'blue', w: 800 });
        [0, 1].forEach(i => out += D.box(10 + i * 84, 32, 76, 36, 'app', { c: 'blue' }) + D.box(10 + i * 84, 72, 76, 56, 'guest\nOS', { c: 'violet', size: 12 }));
        out += D.box(10, 132, 160, 30, 'hypervisor', { c: 'line', size: 12 }) + D.box(10, 166, 160, 30, 'hardware', { c: 'line', size: 12 });
        out += D.text(270, 18, 'Containers', { c: 'green', w: 800, s: 2 });
        [0, 1, 2].forEach(i => out += D.box(190 + i * 54, 92, 50, 36, 'app', { c: 'green', s: 2, size: 12 }));
        out += D.box(190, 132, 160, 30, 'host kernel', { c: 'amber', s: 2, size: 12 }) + D.box(190, 166, 160, 30, 'hardware', { c: 'line', s: 2, size: 12 });
        out += D.box(10, 212, 164, 48, 'namespaces', { c: 'pink', s: 3, sub: 'own files, network, PIDs' })
          + D.box(186, 212, 164, 48, 'cgroups', { c: 'pink', s: 3, sub: 'CPU and memory limits' });
        return out;
      },
      key: 'A container is an isolated process, not a little computer.',
      say: 'VMs virtualise hardware; containers isolate processes on a shared kernel. VMs give a stronger boundary.',
      trap: 'On a Mac or Windows, Linux containers run inside a small Linux VM, because they need a Linux kernel.',
    },
    {
      t: 'Images are layers', h: 270,
      steps: [
        'Each instruction in the Dockerfile adds a layer on top of the last.',
        'Unchanged layers are reused from cache. A change rebuilds that layer and all above it.',
        'So copy what changes rarely first. Editing code then skips the slow install.',
      ],
      draw() {
        const layer = (y, l, tag, c, o) => D.box(30, y, 230, 34, l, { c, mono: true, size: 11.5, r: 5, ...o }) + D.text(304, y + 17, tag, { c, size: 11, ...o });
        return layer(186, 'FROM node:22', '', 'dim', {}) + layer(150, 'COPY package*.json ./', '', 'dim', {}) + layer(114, 'RUN npm ci', '', 'dim', {})
          + layer(78, 'COPY . .', '', 'dim', {}) + layer(42, 'CMD ["node","server.js"]', '', 'dim', {})
          + D.text(304, 203, 'cached', { c: 'dim', size: 11, s: 2 }) + layer(150, 'COPY package*.json ./', 'cached', 'green', { s: 2 }) + layer(114, 'RUN npm ci', 'cached', 'green', { s: 2 })
          + layer(78, 'COPY . .', 'rebuilt', 'red', { s: 2 }) + layer(42, 'CMD ["node","server.js"]', 'rebuilt', 'red', { s: 2 })
          + D.text(145, 22, 'you edited one source file', { s: 2, c: 'red', size: 12 })
          + D.text(180, 244, 'dependencies installed once, not every build', { s: 3, c: 'green', w: 700, size: 12 });
      },
      key: 'Order the Dockerfile from least to most often changed.',
      say: 'I also use multi-stage builds, so compilers and dev dependencies never reach the final image.',
      trap: 'Deleting a file in a later layer does not remove it from the image. A copied secret is still in there.',
    },
    {
      t: 'Containers are disposable', h: 260,
      steps: [
        'A running container can write files, into its own temporary top layer.',
        'Remove the container and those files are gone.',
        'Keep data outside it: a volume, a database, or object storage.',
      ],
      draw() {
        return D.box(30, 20, 150, 120, 'container', { c: 'blue', u: 2 }) + D.box(44, 90, 122, 36, 'uploads/ 📄', { c: 'amber', u: 2, mono: true, size: 12 })
          + D.box(30, 20, 150, 120, '', { c: 'red', s: 2, u: 3, dash: true, fill: 0.04 }) + D.text(105, 80, '💨 removed,\nfiles and all', { s: 2, u: 3, c: 'red', w: 700 })
          + D.box(30, 20, 150, 120, 'new container', { c: 'green', s: 3 })
          + D.box(220, 60, 120, 90, 'volume', { c: 'violet', s: 3, sub: 'data stays' }) + D.arrow(182, 100, 218, 100, { c: 'violet', s: 3, both: true })
          + D.text(180, 200, 'replace containers, keep data', { s: 3, c: 'violet', w: 700 });
      },
      key: 'Treat containers as replaceable. Anything you would miss lives outside.',
      say: 'Stateless containers are easy to scale and replace, which is what orchestrators rely on.',
      trap: 'Fixing a bug by editing inside a running container. The next deploy silently undoes it.',
    },
    {
      t: 'Wiring them together', h: 260,
      steps: [
        'A container has its own network. Publish a port to reach it from outside.',
        'Containers on a shared network find each other by name.',
        'Settings come in from outside, usually as environment variables.',
      ],
      draw() {
        return D.box(8, 70, 66, 46, 'browser', { c: 'dim', size: 12 })
          + D.box(118, 24, 234, 150, '', { c: 'line', fill: 0.04 }) + D.text(236, 40, 'your machine', { c: 'faint', size: 11 })
          + D.box(130, 66, 90, 54, 'web', { c: 'blue', sub: 'listens :3000' })
          + D.arrow(76, 93, 128, 93, { c: 'green', label: '8080', mono: true, tc: 'green' }) + D.flow('M76 93 L128 93', { c: 'green', r: 3 })
          + D.box(262, 66, 80, 54, 'db', { c: 'teal', s: 2, sub: ':5432' }) + D.arrow(222, 93, 260, 93, { s: 2, c: 'ink' }) + D.text(241, 140, 'db:5432', { s: 2, mono: true, size: 11, c: 'teal' })
          + D.box(80, 202, 220, 40, 'DATABASE_URL=…', { c: 'amber', s: 3, mono: true, size: 12 }) + D.arrow(175, 200, 175, 124, { c: 'amber', s: 3 });
      },
      key: 'Ports let the outside in, names connect the inside, environment supplies the settings.',
      say: '-p 8080:3000 maps host port 8080 to port 3000 in the container.',
      trap: 'Using localhost to reach another container. Inside a container, localhost is itself.',
    },
  ],
  quiz: [
    { q: 'Main difference between a container and a virtual machine?',
      a: ['A container shares the host kernel; a VM runs its own OS', 'A container is a VM with a smaller disk', 'A VM can only run one program at a time'],
      why: 'That one fact explains the speed, size and isolation differences.' },
    { q: 'Every code change makes the build reinstall all dependencies. Fix?',
      a: ['Copy the package files and install before copying the source', 'Use a bigger build machine', 'Put every instruction into a single layer'],
      why: 'Then the install layer stays cached when only source changes.' },
    { q: 'Your web container cannot reach the database at localhost:5432. Why?',
      a: ['localhost is the web container itself; use the database\'s name', 'Containers cannot talk to each other', 'The port must always be 80 inside containers'],
      why: 'Each container has its own network namespace.' },
  ],
});

SETS.push({
  id: 'box-k8s', topic: 'containers', title: 'Kubernetes: say what you want',
  blurb: 'Desired state, services, health checks, limits and rolling updates.',
  cards: [
    {
      t: 'Desired state', h: 260,
      steps: [
        'You declare what you want: three copies of the web app.',
        'One dies. The cluster now has two, which is not what you asked for.',
        'A controller notices the gap and starts a replacement. It never stops checking.',
      ],
      draw() {
        const pod = (x, c, o, l = 'web') => D.box(x, 112, 80, 54, l, { c, ...o });
        return D.box(90, 14, 180, 48, 'want: 3', { c: 'violet', sub: 'your YAML file', mono: true })
          + pod(30, 'green') + pod(140, 'green') + pod(250, 'green', { u: 2 })
          + pod(250, 'red', { s: 2, u: 3 }, '✕') + D.text(180, 190, 'have: 2', { s: 2, u: 3, c: 'red', w: 800, mono: true })
          + pod(250, 'green', { s: 3 }, 'web (new)') + D.text(180, 190, 'have: 3', { s: 3, c: 'green', w: 800, mono: true })
          + D.arrow(180, 64, 180, 108, { s: 3, c: 'violet', both: true }) + D.text(228, 86, 'reconcile', { s: 3, c: 'violet', size: 12 })
          + D.text(180, 232, 'compare want and have, forever', { s: 3, c: 'dim', size: 12 });
      },
      key: 'You describe the end state. Control loops keep working towards it.',
      say: 'Kubernetes is declarative: controllers reconcile actual state with desired state, which is where self-healing comes from.',
      trap: 'Changing things by hand. The controller, or the next apply, will put them back.',
    },
    {
      t: 'Pods, Deployments, Services', h: 270,
      steps: [
        'A Pod is the unit that runs: one container, or a few tightly coupled ones.',
        'A Deployment keeps the right number of identical pods.',
        'Pods come and go, so a Service gives them one stable name and shares out requests.',
      ],
      draw() {
        let out = '';
        [0, 1, 2].forEach(i => out += D.box(30 + i * 108, 178, 84, 56, 'Pod', { c: 'blue', sub: '10.0.0.' + (4 + i * 3), mono: true }));
        out += D.box(14, 160, 332, 90, '', { c: 'violet', s: 2, fill: 0.04, dash: true }) + D.text(180, 262, 'Deployment: 3 replicas', { s: 2, c: 'violet', w: 700 });
        out += D.box(110, 72, 140, 46, 'Service', { c: 'green', s: 3, sub: 'web', mono: true });
        [0, 1, 2].forEach(i => out += D.arrow(180, 120, 72 + i * 108, 176, { c: 'green', s: 3 }));
        out += D.box(140, 8, 80, 36, 'caller', { c: 'dim', s: 3 }) + D.arrow(180, 46, 180, 70, { s: 3 }) + D.flow('M180 46 L180 120 L288 176', { c: 'green', s: 3 });
        return out;
      },
      key: 'Never depend on a particular pod. Talk to the Service.',
      say: 'An Ingress or gateway usually sits in front, routing outside traffic to services.',
      trap: 'Treating pods like pet servers, with their own addresses and local files.',
    },
    {
      t: 'Health checks', h: 260,
      steps: [
        'A running process is not necessarily a working one.',
        'Readiness failing: stop sending it traffic until it recovers.',
        'Liveness failing: it is stuck, so restart it.',
      ],
      draw() {
        return D.box(130, 20, 100, 36, 'traffic', { c: 'dim' })
          + D.box(30, 110, 130, 60, 'Pod A', { c: 'green', sub: 'ready' }) + D.arrow(160, 58, 100, 108, { c: 'green' })
          + D.box(200, 110, 130, 60, 'Pod B', { c: 'dim', sub: 'running' , u: 2 }) + D.arrow(200, 58, 262, 108, { c: 'dim', u: 2 })
          + D.box(200, 110, 130, 60, 'Pod B', { c: 'amber', s: 2, u: 3, sub: 'warming up' }) + D.arrow(200, 58, 262, 108, { c: 'red', s: 2, u: 3, dash: true }) + D.mark(231, 83, '✕', { s: 2, u: 3, c: 'red' })
          + D.box(200, 110, 130, 60, 'Pod B ↻', { c: 'red', s: 3, sub: 'deadlocked' })
          + D.box(10, 200, 164, 46, 'readiness', { c: 'amber', s: 2, sub: 'fail → no traffic' }) + D.box(186, 200, 164, 46, 'liveness', { c: 'red', s: 3, sub: 'fail → restart' });
      },
      key: 'Ready means "send me work". Alive means "do not restart me".',
      say: 'I keep liveness checks simple and put dependency checks, if anywhere, in readiness.',
      trap: 'A liveness check that needs the database. A brief database blip then restarts every pod at once.',
    },
    {
      t: 'Requests and limits', h: 260,
      steps: [
        'A request is what a pod is promised. The scheduler places pods by it.',
        'A limit is the ceiling a pod may use.',
        'Past the memory limit it is killed (OOM). Past the CPU limit it is only slowed.',
      ],
      draw() {
        return D.box(20, 40, 320, 52, '', { c: 'line', fill: 0.05 }) + D.text(20, 26, 'node memory', { a: 'start', c: 'dim', size: 12 })
          + D.box(24, 44, 110, 44, 'pod 1\nrequest', { c: 'blue', size: 11, fill: 0.45 }) + D.box(138, 44, 90, 44, 'pod 2\nrequest', { c: 'violet', size: 11, fill: 0.45 })
          + D.text(284, 66, 'free', { c: 'faint' })
          + D.text(20, 126, 'pod 1', { a: 'start', c: 'blue', s: 2, size: 12 }) + D.box(20, 138, 110, 30, 'request', { c: 'blue', s: 2, size: 11, fill: 0.45 })
          + D.line(240, 130, 240, 178, { c: 'red', s: 2, sw: 3 }) + D.text(240, 122, 'limit', { c: 'red', s: 2, w: 800 })
          + D.box(20, 196, 164, 52, 'memory over', { c: 'red', s: 3, sub: 'killed (OOM)' }) + D.box(196, 196, 164, 52, 'CPU over', { c: 'amber', s: 3, sub: 'throttled' });
      },
      key: 'Requests decide where it runs. Limits decide what happens when it grows.',
      say: 'A pod that keeps restarting with OOMKilled has a leak or a limit set too low, and I check which.',
      trap: 'No requests at all: the scheduler packs blindly and a busy neighbour starves your app.',
    },
    {
      t: 'Rolling updates', h: 282,
      steps: [
        'A new image version is declared.',
        'Pods are replaced a few at a time, each waiting until the new one is ready.',
        'If new pods never become ready, the rollout stalls and old ones keep serving.',
      ],
      draw() {
        const set = (y, kinds, s, label) => D.text(14, y + 18, label, { a: 'start', s, size: 12, c: 'dim' })
          + kinds.map((k, i) => D.box(100 + i * 63, y, 56, 36, k === 'x' ? 'v2 ✕' : k, { c: k === 'v1' ? 'blue' : k === 'x' ? 'red' : 'green', s, size: 12, fill: 0.4 })).join('');
        return set(14, ['v1', 'v1', 'v1'], 1, 'before') + set(66, ['v2', 'v1', 'v1'], 2, 'step 1') + set(118, ['v2', 'v2', 'v1'], 2, 'step 2') + set(170, ['v2', 'v2', 'v2'], 2, 'done')
          + D.text(180, 224, 'a bad build:', { s: 3, c: 'red', size: 12 }) + set(236, ['x', 'v1', 'v1', 'v1'], 3, 'stalls');
      },
      key: 'Change gradually, let readiness gate each step, and keep the way back.',
      say: 'It relies on old and new versions running side by side, so APIs and schemas must stay compatible.',
      trap: 'Reaching for Kubernetes for one small app. A managed platform is often the better answer, and saying so is good.',
    },
  ],
  quiz: [
    { q: 'A pod is deleted from a Deployment set to 3 replicas. What happens?',
      a: ['A new pod is created to get back to 3', 'The Deployment is now 2 until you edit it', 'The same pod is restored with its old files'],
      why: 'The controller reconciles towards the declared count, with a fresh pod.' },
    { q: 'An app needs 40 seconds to warm up and gets errors if hit early. Which check?',
      a: ['Readiness', 'Liveness', 'Neither: add a bigger limit'],
      why: 'Readiness holds traffic back. A liveness check could restart it forever.' },
    { q: 'A container exceeds its CPU limit. What happens?',
      a: ['It is throttled and runs slower', 'It is killed at once', 'It borrows from another pod'],
      why: 'CPU can be squeezed. Memory cannot, so exceeding that kills.' },
  ],
});
