/** PD Guardian Event Bus · Step 1.4 */
export class EventBus {
  #listeners = new Map();
  emit(type, payload = {}) {
    const event = { event_id: crypto.randomUUID?.() ?? `${Date.now()}-${Math.random()}`, type, timestamp: new Date().toISOString(), payload };
    for (const handler of this.#listeners.get(type) ?? []) handler(event);
    for (const handler of this.#listeners.get('*') ?? []) handler(event);
    return event;
  }
  on(type, handler) {
    if (!this.#listeners.has(type)) this.#listeners.set(type, new Set());
    this.#listeners.get(type).add(handler);
    return () => this.#listeners.get(type)?.delete(handler);
  }
}
