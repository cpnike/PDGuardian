# PD Guardian

AIoT Peritoneal Dialysis monitoring and simulation prototype.

## Run locally
Open `index.html` in a modern browser. No server or build step is required.

## GitHub Pages
1. Upload this folder to a GitHub repository (or extract the ZIP and upload all contents).
2. In the repository, open **Settings → Pages**.
3. Set deployment source to **Deploy from a branch**, choose `main` and `/ (root)`.
4. Save and wait for the Pages URL.

## Features
- Overview, Live Monitoring, AI Analysis, Patient Education, History & Reports
- Synthetic vitals, ECG and blood pressure trace
- PD scenario presets and multiple complications
- Sensor dropout behavior (SpO₂ unavailable, not zero)
- Simulation log and CSV export
- Data Contract v1.1 normalization and JSON export

## Data Contract
`js/pd_guardian_data_contract.js` provides `window.PDGuardianDataContract` and is called on every simulation tick to produce normalized records. The normalized records can be exported with **Export Data Contract JSON**.

Schema and example record are under `data/`.

## Safety notice
This is a software prototype using synthetic data. It is not connected to medical devices, is not clinically validated, and is not intended for diagnosis or treatment decisions.
