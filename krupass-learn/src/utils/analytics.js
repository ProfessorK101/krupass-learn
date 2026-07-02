export function trackEvent(name, payload = {}) {
  try {
    const raw = localStorage.getItem('kp_events') || '[]';
    const events = JSON.parse(raw);
    events.push({ name, payload, ts: Date.now() });
    localStorage.setItem('kp_events', JSON.stringify(events));
  } catch (e) {
    console.warn('analytics track failed', e);
  }
  // lightweight: also print to console for now
  console.log('ANALYTICS', name, payload);
}
