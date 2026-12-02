// Backend: runs the ECMP vs SDN load-balancing model on the server.
module.exports = (req, res) => {
  const q = req.query || {};
  const n = Math.min(Math.max(parseInt(q.flows) || 32, 1), 512);
  const mode = q.mode === 'm' ? 'm' : 'e';
  const failed = String(q.failed || '').split(',').filter(x => x !== '').map(Number);
  const live = [0, 1, 2, 3].filter(i => !failed.includes(i));
  if (!live.length) return res.status(400).json({ error: 'All core switches failed' });
  const E = [0, 0, 0, 0], D = [0, 0, 0, 0], cnt = [0, 0, 0, 0];
  for (let i = 0; i < n; i++) {
    const f = mode === 'e' ? 10 : (Math.random() < 0.2 ? 10 : 1);
    const c = live[Math.floor(Math.random() * live.length)];
    E[c] += f; cnt[c]++;
    let b = live[0]; live.forEach(k => { if (D[k] < D[b]) b = k; });
    D[b] += f;
  }
  let collisions = 0; cnt.forEach(c => { if (c > 1) collisions += c - 1; });
  res.setHeader('Cache-Control', 'no-store');
  res.status(200).json({ ecmp: E, sdn: D, collisions, flows: n, mode, source: 'server' });
};
