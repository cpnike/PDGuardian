/** Local session store interface; later swap for Firebase / cloud repository. */
export class SessionStore {
  constructor(){this.records=[];this.events=[];}
  appendRecord(record){this.records.push(structuredClone(record));return record;}
  appendEvent(event){this.events.push(structuredClone(event));return event;}
  exportSession(){return {exported_at:new Date().toISOString(),records:this.records,events:this.events};}
  clear(){this.records.length=0;this.events.length=0;}
}
