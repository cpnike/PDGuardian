/** AI interface stub · Step 1.5; replace with backend inference when deployed. */
export class AIAdapter {
  constructor({endpoint='/api/v1/analyze',fetchImpl=globalThis.fetch}={}){this.endpoint=endpoint;this.fetchImpl=fetchImpl;}
  async analyze(record){
    if(!this.fetchImpl) return {status:'unavailable',model:'local-stub',summary:'AI API 尚未連線。',anomaly_score:null};
    try{const r=await this.fetchImpl(this.endpoint,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({record})});if(!r.ok)throw new Error(`HTTP ${r.status}`);return await r.json();}
    catch(e){return {status:'offline',model:'api-adapter',summary:'分析服務目前無法連線。',anomaly_score:null,error:e.message};}
  }
}
