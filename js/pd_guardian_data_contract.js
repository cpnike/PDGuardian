/* PD Guardian data contract v1.1.0 — no UI dependencies. */
(function (root) {
  const VERSION = '1.1.0';
  const SENSOR_KEYS = ['ecg', 'spo2', 'bp', 'temperature', 'weight', 'dialysis'];
  const complicationKey = (s) => String(s || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  const finiteOrNull = (v) => (v === null || v === undefined || v === '' || !Number.isFinite(Number(v)) ? null : Number(v));

  function makeSensor(status = 'online', now = new Date().toISOString(), quality = 1, errorCode = null) {
    const normalized = ['online', 'degraded', 'offline', 'unknown'].includes(status) ? status : 'unknown';
    return {
      status: normalized,
      last_update: normalized === 'offline' ? null : now,
      error_code: normalized === 'offline' ? (errorCode || 'SENSOR_DROPOUT') : errorCode,
      quality: normalized === 'offline' ? null : finiteOrNull(quality)
    };
  }

  function buildRecord(v5 = {}, opts = {}) {
    const now = opts.timestamp || new Date().toISOString();
    const complications = (opts.complications || v5.complications || v5.scenario || [])
      .map(complicationKey).filter(Boolean);
    const sensorsIn = opts.sensors || {};
    const sensorDropoutSelected = complications.includes('sensor') || complications.includes('sensor_dropout');
    const sensors = Object.fromEntries(SENSOR_KEYS.map(k => [k, makeSensor(
      sensorsIn[k]?.status || (k === 'spo2' && (v5.spo2 == null || sensorDropoutSelected) ? 'offline' : 'online'),
      sensorsIn[k]?.last_update || now,
      sensorsIn[k]?.quality ?? 1,
      sensorsIn[k]?.error_code || (k === 'spo2' && (v5.spo2 == null || sensorDropoutSelected) ? 'SENSOR_DROPOUT' : null)
    )]));

    const fill = finiteOrNull(opts.fill_volume_ml ?? v5.fill_volume_ml);
    const drain = finiteOrNull(opts.drain_volume_ml ?? v5.drain_volume_ml);
    const calculatedUF = fill !== null && drain !== null ? drain - fill : null;
    const suppliedUF = finiteOrNull(v5.uf ?? v5.net_uf_ml);
    const uf = calculatedUF !== null ? calculatedUF : suppliedUF;
    const weight = finiteOrNull(v5.weight ?? v5.weight_kg);
    const height = finiteOrNull(opts.height_cm ?? v5.height_cm ?? v5.height);
    const baselineWeight = finiteOrNull(opts.baseline_weight_kg ?? v5.baseline_weight_kg);
    const bmi = weight !== null && height !== null && height > 0 ? +(weight / ((height / 100) ** 2)).toFixed(1) : finiteOrNull(v5.bmi);
    const weightChange = weight !== null && baselineWeight !== null ? +(weight - baselineWeight).toFixed(2) : null;
    const warnings = [];
    if (calculatedUF !== null && suppliedUF !== null && Math.abs(calculatedUF - suppliedUF) > 1) warnings.push('NET_UF_MISMATCH: supplied Net UF differs from drain minus fill.');
    if (height === null) warnings.push('HEIGHT_MISSING: BMI cannot be recalculated without height.');
    if (weight !== null && baselineWeight === null) warnings.push('BASELINE_WEIGHT_MISSING: weight change cannot be calculated.');
    if (sensorDropoutSelected && sensors.spo2.status !== 'offline') warnings.push('SENSOR_DROPOUT_SELECTED_BUT_SPO2_NOT_OFFLINE.');
    const missingFields = [];
    ['hr', 'sys', 'dia', 'spo2', 'temp'].forEach(k => { if (v5[k] == null) missingFields.push('vitals.' + k); });
    if (fill === null) missingFields.push('dialysis.fill_volume_ml');
    if (drain === null) missingFields.push('dialysis.drain_volume_ml');
    const overall = warnings.some(w => w.startsWith('NET_UF_MISMATCH')) ? 'partial' : missingFields.length ? 'partial' : 'valid';

    return {
      schema_version: VERSION,
      record_id: opts.record_id || `rec_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      patient_id: opts.patient_id || 'PD_SIM_001',
      session_id: opts.session_id || 'sess_local',
      timestamp: now,
      elapsed_sec: finiteOrNull(opts.elapsed_sec ?? v5.elapsed_sec ?? v5.n) ?? 0,
      source: opts.source || 'virtual_simulator',
      vitals: {
        heart_rate_bpm: finiteOrNull(v5.hr),
        systolic_bp_mmhg: finiteOrNull(v5.sys),
        diastolic_bp_mmhg: finiteOrNull(v5.dia),
        spo2_percent: sensorDropoutSelected ? null : finiteOrNull(v5.spo2),
        temperature_c: finiteOrNull(v5.temp)
      },
      dialysis: {
        fill_volume_ml: fill,
        drain_volume_ml: drain,
        net_uf_ml: uf,
        effluent_status: opts.effluent_status || v5.effluent_status || (finiteOrNull(v5.turb) !== null && Number(v5.turb) > 0.45 ? 'cloudy' : 'clear'),
        effluent_turbidity_index: finiteOrNull(v5.turb),
        dialysis_phase: opts.dialysis_phase || v5.dialysis_phase || 'unknown'
      },
      body: { weight_kg: weight, height_cm: height, bmi, baseline_weight_kg: baselineWeight, weight_change_kg: weightChange },
      sensors,
      simulation: {
        running: Boolean(opts.running ?? v5.running),
        update_interval_sec: [1, 3, 5, 10].includes(Number(opts.update_interval_sec ?? v5.update_interval_sec)) ? Number(opts.update_interval_sec ?? v5.update_interval_sec) : 1,
        preset: opts.preset ?? v5.preset ?? null,
        complications: [...new Set(complications)],
        simulation_mode: opts.simulation_mode || (complications.length ? 'scenario' : 'normal')
      },
      data_quality: { overall, missing_fields: missingFields, warnings },
      ai: opts.ai ?? null,
      alerts: opts.alerts || []
    };
  }


  function validateRecord(record) {
    const errors = [], warnings = [...(record?.data_quality?.warnings || [])];
    if (record?.schema_version !== VERSION) errors.push('SCHEMA_VERSION_UNSUPPORTED');
    if (!record?.record_id || !record?.patient_id || !record?.session_id) errors.push('IDENTIFIER_MISSING');
    if (!record?.timestamp || Number.isNaN(Date.parse(record.timestamp))) errors.push('TIMESTAMP_INVALID');
    const d = record?.dialysis || {};
    if (d.fill_volume_ml != null && d.drain_volume_ml != null && d.net_uf_ml != null && Math.abs((d.drain_volume_ml - d.fill_volume_ml) - d.net_uf_ml) > 1) errors.push('NET_UF_CALCULATION_INVALID');
    const b = record?.body || {};
    if (b.weight_kg != null && b.height_cm != null && b.height_cm > 0 && b.bmi != null) {
      const calc = b.weight_kg / ((b.height_cm / 100) ** 2);
      if (Math.abs(calc - b.bmi) > 0.2) warnings.push('BMI_RECALCULATION_MISMATCH');
    }
    for (const [key, sensor] of Object.entries(record?.sensors || {})) {
      if (sensor.status === 'offline' && sensor.quality !== null) warnings.push(`SENSOR_${key.toUpperCase()}_OFFLINE_QUALITY_SHOULD_BE_NULL`);
    }
    return { valid: errors.length === 0, errors, warnings };
  }

  const api = { VERSION, SENSOR_KEYS, makeSensor, buildRecord, validateRecord };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.PDGuardianDataContract = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
