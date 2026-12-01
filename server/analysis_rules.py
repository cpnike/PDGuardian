"""Deterministic educational rule analysis. Not a clinical model or medical device."""
from typing import Any

def analyze_record(record: dict[str, Any]) -> dict[str, Any]:
    flags, suggestions = [], []
    def val(key):
        v = record.get(key)
        return None if v is None else float(v)
    hr, spo2, sys, dia, temp, uf, turb, weight = map(val, ('hr','spo2','sys','dia','temp','uf','turb','weight'))
    if hr is not None and (hr < 50 or hr > 120):
        flags.append({'code':'HR_OUT_OF_RANGE','severity':'warning','value':hr,'message':'Heart rate outside the simulator reference band (50–120 bpm).'})
    if spo2 is not None and spo2 < 92:
        flags.append({'code':'SPO2_LOW','severity':'warning','value':spo2,'message':'SpO₂ below the simulator alert threshold (92%). Verify signal and seek clinical assessment as appropriate.'})
    if sys is not None and dia is not None:
        if sys >= 180 or dia >= 120:
            flags.append({'code':'BP_CRITICAL_RANGE','severity':'critical','value':f'{sys:g}/{dia:g}','message':'Blood pressure in the simulator critical range.'})
        elif sys >= 140 or dia >= 90:
            flags.append({'code':'BP_HIGH','severity':'abnormal','value':f'{sys:g}/{dia:g}','message':'Blood pressure in the simulator high range.'})
        elif sys >= 130 or dia >= 80:
            flags.append({'code':'BP_ELEVATED','severity':'warning','value':f'{sys:g}/{dia:g}','message':'Blood pressure in the simulator elevated range.'})
        elif sys < 90 or dia < 60:
            flags.append({'code':'BP_LOW','severity':'warning','value':f'{sys:g}/{dia:g}','message':'Blood pressure in the simulator low range.'})
    if temp is not None and temp >= 38:
        flags.append({'code':'FEVER','severity':'warning','value':temp,'message':'Temperature at or above 38°C in the simulator.'})
    if turb is not None and turb >= 55:
        flags.append({'code':'EFFLUENT_CLOUDY_PATTERN','severity':'critical','value':turb,'message':'Cloudy-effluent pattern: if this represents a real patient, contact the PD care team urgently; do not wait for AI.'})
    if uf is not None and uf < 0:
        flags.append({'code':'NEGATIVE_UF','severity':'warning','value':uf,'message':'Negative net ultrafiltration in this synthetic record.'})
    if uf is not None and uf < 80:
        flags.append({'code':'LOW_UF_PATTERN','severity':'info','value':uf,'message':'Net UF is below the simulator low-UF marker (80 mL). Interpret with prescription and clinical context.'})
    if not flags:
        suggestions.append('No simulator rule triggered for this record; this does not establish that the patient is well.')
    else:
        suggestions.append('Review trends, symptoms, measurement quality, and the prescribed PD plan with the care team. Simulator flags are not diagnoses.')
    rank = {'info':0,'warning':1,'abnormal':2,'critical':3}
    highest = max((f['severity'] for f in flags), key=lambda s:rank[s], default='none')
    return {'status':'rules_completed','model':'pdguardian-rule-engine-v1','is_ml_model':False,'anomaly_score':None,'highest_severity':highest,'flags':flags,'suggestions':suggestions,'summary':('Triggered '+str(len(flags))+' simulator rule(s); highest severity: '+highest+'.' if flags else 'No simulator rules triggered.'),'disclaimer':'Synthetic educational rules only; not validated, not a diagnosis, and not for treatment decisions.'}
