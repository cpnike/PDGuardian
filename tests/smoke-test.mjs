import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { EventBus } from '../js/event-bus.js';
import { AlertManager } from '../js/alert-manager.js';
import { SensorSimulator } from '../js/sensor-simulator.js';
import { SessionStore } from '../js/session-store.js';
const bus=new EventBus();let events=0;bus.on('*',()=>events++);
const alerts=new AlertManager(bus);alerts.add({code:'BP_HIGH',severity:'abnormal',message:'synthetic high BP'});assert.equal(alerts.getHighestSeverity().severity,'abnormal');assert.equal(alerts.acknowledge('BP_HIGH'),true);
const sensors=new SensorSimulator(bus);assert.equal(sensors.setState('bp','offline').status,'offline');assert.equal(sensors.get('bp').quality,0);
const store=new SessionStore();store.appendRecord({timestamp:'test'});store.appendEvent({type:'sensor.offline'});assert.equal(store.exportSession().records.length,1);assert.equal(events,3);
const html=await readFile(new URL('../index.html',import.meta.url),'utf8');
assert.match(html,/const WAVE_RATE=120, WAVE_WINDOW_SECONDS=8, WAVE_SAMPLES=WAVE_RATE\*WAVE_WINDOW_SECONDS/);assert.match(html,/ecg\.phase\+0\.68/);assert.match(html,/bpTrace\.buffer\.push\(arterialPulseAtPhase/);assert.match(html,/function downloadJSON\(\)/);assert.match(html,/function ruleAnalyzeLocal\(d\)/);
console.log('Event, alerts, sensors, store, shared waveform, frontend rules, JSON export: PASS');
// UI integration smoke checks for the updated HTML monitor and analysis action.
import { readFileSync } from 'node:fs';
const uiHtml = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
for (const token of ['patientTempStatus', 'setTemperatureMonitorLevel', 'temperatureLevel', 'Analyze Current Data', 'analyzeCurrentData']) {
  if (!uiHtml.includes(token)) throw new Error(`Missing UI feature token: ${token}`);
}
console.log('Temperature monitor alerts and AI Analysis action UI checks: PASS');
