// Topics, in catalog order. Each decks/<file>.js pushes its sets into SETS (format: ../CONTENT.md).
const TOPICS = [
  { id: 'interview', name: 'Interview', color: '#4ade80', blurb: 'Your story and how to think out loud' },
  { id: 'ai', name: 'AI', color: '#a78bfa', blurb: 'Models, tools and your own data' },
  { id: 'react', name: 'React', color: '#38bdf8', blurb: 'State, rendering and effects' },
  { id: 'js', name: 'JavaScript', color: '#facc15', blurb: 'The language underneath' },
  { id: 'web', name: 'Web & Security', color: '#fb923c', blurb: 'Requests, and keeping them safe' },
  { id: 'systems', name: 'Systems & Data', color: '#818cf8', blurb: 'Scaling, databases, trade-offs' },
  { id: 'containers', name: 'Containers', color: '#60a5fa', blurb: 'Images, processes, orchestration' },
  { id: 'dev', name: 'Modern Dev', color: '#2dd4bf', blurb: 'CI/CD and Git' },
  { id: 'patterns', name: 'Patterns', color: '#e879f9', blurb: 'Reusable shapes of solutions' },
  { id: 'ux', name: 'UX', color: '#fb7185', blurb: 'Why a screen feels easy or hard' },
];
const SETS = [];

// Spelled out under a card's title wherever they appear.
const GLOSS = {
  RAG: 'Retrieval-Augmented Generation', MCP: 'Model Context Protocol', LLM: 'Large Language Model',
  RPC: 'Remote Procedure Call', IDE: 'Integrated Development Environment', SDK: 'Software Development Kit',
  CI: 'Continuous Integration', CD: 'Continuous Delivery or Deployment', E2E: 'End-to-End',
  STAR: 'Situation, Task, Action, Result', DOM: 'Document Object Model', JSX: 'JavaScript XML',
  DNS: 'Domain Name System', IP: 'Internet Protocol', TCP: 'Transmission Control Protocol', TLS: 'Transport Layer Security',
  HTTPS: 'HTTP Secure', QUIC: 'a newer transport built on UDP', UDP: 'User Datagram Protocol', CDN: 'Content Delivery Network',
  CSSOM: 'CSS Object Model', XSS: 'Cross-Site Scripting', CSRF: 'Cross-Site Request Forgery', CSP: 'Content Security Policy',
  ACID: 'Atomic, Consistent, Isolated, Durable', QPS: 'Queries Per Second', VM: 'Virtual Machine', OOM: 'Out Of Memory', PR: 'Pull Request',
};
// Too familiar to spell out.
const GLOSS_SKIP = ['API', 'UI', 'UX', 'URL', 'ID', 'CPU', 'JSON', 'SQL', 'HTML', 'CSS', 'HTTP', 'OS', 'OK'];
