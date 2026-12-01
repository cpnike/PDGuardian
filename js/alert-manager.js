/** Severity-ordered alert aggregation · Step 1.4 */
const ORDER = { info: 0, warning: 1, abnormal: 2, critical: 3 };
export class AlertManager {
  constructor(bus) { this.bus = bus; this.history = []; }
  add({ code, severity = 'warning', message, source = 'rule-engine', value = null }) {
    const alert = { code, severity, message, source, value, timestamp: new Date().toISOString(), acknowledged: false };
    this.history.unshift(alert);
    this.bus?.emit('alert.created', alert);
    return alert;
  }
  clear(code, reason = 'condition resolved') {
    this.bus?.emit('alert.resolved', { code, reason, timestamp: new Date().toISOString() });
  }
  getActive() { return [...this.history].filter(a => !a.acknowledged); }
  getHighestSeverity() { return this.getActive().sort((a,b) => ORDER[b.severity]-ORDER[a.severity])[0] ?? null; }
  acknowledge(code) { const a=this.history.find(x=>x.code===code&&!x.acknowledged); if(a){a.acknowledged=true;this.bus?.emit('alert.acknowledged',a);} return Boolean(a); }
}
