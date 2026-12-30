import { assessWindow } from './window.mjs';

console.log(assessWindow({
  start: '2026-03-01T00:00:00Z',
  end: '2026-03-01T23:59:59Z',
  inventory: ['cedar', 'fern', 'oak'],
  records: [
    { source: 'cedar', captured: '2026-03-01T12:00:00Z' },
    { source: 'cedar', captured: '2026-03-01T12:15:00Z' },
    { source: 'fern', captured: '2026-02-28T23:00:00Z' }
  ]
}));
