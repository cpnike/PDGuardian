/** Deterministic sensor state simulator · Step 1.4 */
export const SENSOR_STATES = ['online','degraded','offline'];
export class SensorSimulator {
  constructor(bus, seed = 12345) { this.bus=bus; this.seed=seed; this.sensors=new Map(); }
  #random(){ this.seed=(this.seed*16807)%2147483647; return (this.seed-1)/2147483646; }
  setState(sensorId, status, options={}) {
    if(!SENSOR_STATES.includes(status)) throw new Error(`Invalid sensor state: ${status}`);
    const sensor={sensor_id:sensorId,status,last_update:new Date().toISOString(),quality:status==='online'?1:status==='degraded'?0.5:0,error_code:options.errorCode??null,latency_ms:options.latencyMs??0};
    this.sensors.set(sensorId,sensor); this.bus?.emit('sensor.status_changed',sensor); return sensor;
  }
  get(sensorId){return this.sensors.get(sensorId)??{sensor_id:sensorId,status:'unknown',quality:null};}
  snapshot(){return Object.fromEntries(this.sensors);}
  jitter(base, spread=0){return Number((base+(this.#random()*2-1)*spread).toFixed(2));}
}
