"""PD Guardian local prototype API. Synthetic/educational only."""
from datetime import datetime, timezone
from pathlib import Path
import sqlite3, json
from typing import Any
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from analysis_rules import analyze_record

app = FastAPI(title='PD Guardian API', version='1.0-step1-complete')
DB_PATH = Path(__file__).resolve().parent / 'pdguardian.sqlite3'

def db():
    conn=sqlite3.connect(DB_PATH)
    conn.execute('CREATE TABLE IF NOT EXISTS sessions (session_id TEXT PRIMARY KEY, created_at TEXT NOT NULL, label TEXT, data_json TEXT NOT NULL)')
    conn.execute('CREATE TABLE IF NOT EXISTS records (id INTEGER PRIMARY KEY AUTOINCREMENT, session_id TEXT NOT NULL, timestamp TEXT NOT NULL, data_json TEXT NOT NULL)')
    conn.execute('CREATE TABLE IF NOT EXISTS devices (device_id TEXT PRIMARY KEY, name TEXT, kind TEXT, status TEXT, updated_at TEXT NOT NULL, metadata_json TEXT NOT NULL)')
    return conn
class AnalyzeRequest(BaseModel): record: dict[str, Any]
class SessionRequest(BaseModel): session_id: str; label: str=''; metadata: dict[str, Any]={}
class RecordRequest(BaseModel): record: dict[str, Any]
class DeviceRequest(BaseModel): device_id: str; name: str=''; kind: str='sensor'; status: str='unknown'; metadata: dict[str, Any]={}
@app.get('/health')
def health(): return {'status':'ok','timestamp':datetime.now(timezone.utc).isoformat(),'stage':'step-1-complete-prototype','storage':'sqlite-local'}
@app.post('/api/v1/analyze')
def analyze(req: AnalyzeRequest): return analyze_record(req.record)
@app.post('/api/v1/sessions')
def create_session(req: SessionRequest):
    now=datetime.now(timezone.utc).isoformat()
    with db() as c: c.execute('INSERT OR REPLACE INTO sessions VALUES (?,?,?,?)',(req.session_id,now,req.label,json.dumps(req.metadata)))
    return {'session_id':req.session_id,'created_at':now}
@app.post('/api/v1/sessions/{session_id}/records')
def add_record(session_id: str, req: RecordRequest):
    now=req.record.get('time') or req.record.get('timestamp') or datetime.now(timezone.utc).isoformat()
    with db() as c:
        if not c.execute('SELECT 1 FROM sessions WHERE session_id=?',(session_id,)).fetchone(): raise HTTPException(404,'session_not_found')
        c.execute('INSERT INTO records(session_id,timestamp,data_json) VALUES (?,?,?)',(session_id,str(now),json.dumps(req.record)))
    return {'stored':True,'session_id':session_id,'timestamp':now}
@app.get('/api/v1/sessions/{session_id}')
def get_session(session_id: str):
    with db() as c:
        s=c.execute('SELECT session_id,created_at,label,data_json FROM sessions WHERE session_id=?',(session_id,)).fetchone()
        if not s: raise HTTPException(404,'session_not_found')
        rs=c.execute('SELECT timestamp,data_json FROM records WHERE session_id=? ORDER BY id',(session_id,)).fetchall()
    return {'session_id':s[0],'created_at':s[1],'label':s[2],'metadata':json.loads(s[3]),'records':[json.loads(r[1]) for r in rs]}
@app.get('/api/v1/sessions')
def list_sessions():
    with db() as c: rows=c.execute('SELECT session_id,created_at,label FROM sessions ORDER BY created_at DESC').fetchall()
    return [{'session_id':r[0],'created_at':r[1],'label':r[2]} for r in rows]
@app.put('/api/v1/devices')
def register_device(req: DeviceRequest):
    now=datetime.now(timezone.utc).isoformat()
    with db() as c: c.execute('INSERT OR REPLACE INTO devices VALUES (?,?,?,?,?,?)',(req.device_id,req.name,req.kind,req.status,now,json.dumps(req.metadata)))
    return {'registered':True,'device_id':req.device_id,'updated_at':now}
@app.get('/api/v1/devices')
def list_devices():
    with db() as c: rows=c.execute('SELECT device_id,name,kind,status,updated_at,metadata_json FROM devices ORDER BY device_id').fetchall()
    return [{'device_id':r[0],'name':r[1],'kind':r[2],'status':r[3],'updated_at':r[4],'metadata':json.loads(r[5])} for r in rows]
