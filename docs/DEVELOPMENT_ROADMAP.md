# PD Guardian Development Roadmap

## Completed prototype foundation
- v5 browser simulation interface
- Synthetic vital signs, ECG and blood pressure trace
- Scenario presets and selectable complications
- Data Contract v1.1 integrated into simulation tick
- JSON export for normalized records and CSV export for legacy simulation rows

## Next steps
1. Validate schema against exported simulation JSON and add automated tests.
2. Separate simulation engine, UI, and data contract modules.
3. Add patient/session event model and data quality indicators.
4. Build Python ingestion/analysis pipeline (clinical rules + anomaly detection).
5. Implement effluent image classification workflow with curated, labeled data.
6. Add cloud/device integration only after stable schema and local tests.
7. Add consent, privacy, access control, audit, and security review before any real patient data.
