# PD Guardian — Step 1 Complete Prototype

**Open `index.html` directly** for the standalone browser simulator. To run the local API, use the server setup below. This build consolidates the full PD Guardian v5 simulation UI and adds a rule-based live insight panel, JSON export, API analysis, SQLite session history, and sensor/device registry.


## Features in this package
- Full standalone simulation dashboard: Overview, Live Monitoring, AI Analysis, Patient Education, History & Reports.
- Synthetic vitals, PD complication scenarios/presets, and data history.
- **ECG and BP waveform share one clock/phase, fixed 120 Hz sampling, and 8-second viewport** to keep visual frequency and scroll speed synchronized.
- BP monitor classification visual; sensor dropout renders SpO₂ as unavailable (`null`), not zero.
- Live frontend educational rule flags; CSV and JSON synthetic-record export.
- EventBus, AlertManager, sensor-state simulator, and session storage interfaces.
- Data-contract v1.1 JSON Schema, sample record, and normalization helper included in `data/` and `js/.
- FastAPI endpoint `/api/v1/analyze` with transparent threshold-based rule flags (not ML).
- Local SQLite session records and device registry REST endpoints.
- Firebase adapter status placeholder; cloud writes remain disabled without configuration and security rules.

## Start the local API (Python 3.10+)
```bash
cd server
python -m venv .venv
# Windows: .venv\\Scripts\\activate
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload
```
API docs: `http://127.0.0.1:8000/docs` and health check `http://127.0.0.1:8000/health`.

### API examples
Analyze one record:
```bash
curl -X POST http://127.0.0.1:8000/api/v1/analyze -H "Content-Type: application/json" -d '{"record":{"hr":76,"spo2":98,"sys":120,"dia":78,"temp":36.6,"uf":200,"turb":8}}'
```
Create session: `POST /api/v1/sessions` with `{"session_id":"demo-001","label":"Demo"}`.
Append: `POST /api/v1/sessions/demo-001/records` with `{"record":{"hr":76,"time":"2026-01-01T00:00:00Z"}}`.
Read session: `GET /api/v1/sessions/demo-001`; list sessions: `GET /api/v1/sessions`; devices: `PUT/GET /api/v1/devices`.

## Tests
Node 18+ and Python:
```bash
npm test
```

## Roadmap status (Step 1)
- 1.1 data-contract baseline: JSON schema/sample record carried in `data/`.
- 1.2 record normalization/export baseline: covered by schema and sample, browser exports CSV/JSON.
- 1.3 modular demo preserved as `step13_demo.html`.
- 1.4 event/alert/sensor pipeline modules included.
- 1.5 API and Firebase-ready adapter scaffold included.
- 1.6 local persistence/session/device API implemented using SQLite.
- 1.7 cloud Firebase connection preparation: adapter and config guidance only; no credentials or cloud writes.
- 1.8 explainable synthetic rule-analysis endpoint and browser rules integrated; **no trained ML model**.
- 1.9 automated smoke/unit tests included.
- 1.10 consolidated package, documentation, and run instructions.

## Safety and limitations
This is a **development/education prototype**, not a medical device. All simulation values are synthetic and rules are not clinically validated. No real patient data, live IoT devices, Firebase credentials, trained effluent-image model, or validated anomaly-detection model are included. Cloud integration requires your credentials, appropriate security rules, consent/privacy review, and testing. If real cloudy dialysate or concerning symptoms occur, follow PD team's instructions and contact the care team urgently—do not wait for software output.

## Monitor temperature alert thresholds (simulation)
- Normal: 35.0–37.4 °C
- Elevated/caution: 37.5–37.9 °C
- Fever alert: 38.0–38.9 °C
- High fever alert: >=39.0 °C
- Low temperature alert: <35.0 °C
These are prototype display thresholds only, not a diagnostic standard. Interpret temperature with measurement method, symptoms, and clinical context.

AI Analysis page: click **Analyze Current Data** to run the local rule summary on the latest sample and show a basic session trend delta when multiple records exist. This is a rule-based demo, not a trained ML model.

## UI hotfix (AI Analysis page + visual alerts)
- Fixed page-section nesting so AI Analysis, Patient Education, and History & Reports render as independent navigation pages (not nested inside Live Monitoring).
- Added visible colored warning states for the SVG patient scene: cloudy effluent (red), borderline turbidity (amber), clear effluent (green); negative UF (red), low UF (amber), and higher UF (green). These are simulator display thresholds only.
- The AI Analysis page includes the Analyze Current Data action and local rule-based snapshot/trend outputs. It is not a trained clinical AI model.
