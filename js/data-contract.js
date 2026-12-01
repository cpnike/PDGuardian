export function toRecord(d,{patientId='PD_SIM_001',sessionId='session-local',source='simulation',intervalSec=1}={}){
 return {schema_version:'1.1',record_id:`${sessionId}_${Math.round(d.elapsedSec||0)}`,patient_id:patientId,session_id:sessionId,timestamp:new Date().toISOString(),elapsed_sec:d.elapsedSec||0,source,
 vitals:{heart_rate_bpm:d.hr??null,blood_pressure_mmhg:{systolic:d.sbp??null,diastolic:d.dbp??null},spo2_pct:d.spo2??null,temperature_c:d.temp??null},
 dialysis:{fill_volume_ml:d.fillMl??null,drain_volume_ml:d.drainMl??null,net_uf_ml:d.netUfMl??null,effluent_status:d.effluent??'clear',turbidity_pct:d.turbidityPct??null},
 body:{weight_kg:d.weightKg??null},sensors:d.sensorStatus??{spo2:'online'},simulation:{running:true,update_interval_sec:intervalSec,complications:[]},ai:{anomaly_score:null,effluent_class:null,confidence:null,summary:null},alerts:[]};
}
export function validateRecord(r){const errors=[];if(!r.schema_version)errors.push('schema_version required');if(!r.timestamp||Number.isNaN(Date.parse(r.timestamp)))errors.push('timestamp must be ISO-compatible');if(r.dialysis.net_uf_ml!==null&&r.dialysis.net_uf_ml!==r.dialysis.drain_volume_ml-r.dialysis.fill_volume_ml)errors.push('net UF must equal drain minus fill');if(r.vitals.spo2_pct===0)errors.push('offline SpO2 must not be encoded as zero');return {valid:errors.length===0,errors};}
