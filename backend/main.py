from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, Dict, Any
from datetime import datetime
from dotenv import load_dotenv
from fraud_engine import score_transaction
from payload_scanner import analyze_payload

load_dotenv()

app = FastAPI(title="Apka Dhan AI Security Engine")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

STATE: Dict[str, Any] = {
    "locked": False,
    "transactions": [
        {"id": "TXN-901", "vpa": "bescom@icici", "channel": "UPI", "type": "DEBIT", "amount": 1450, "timestamp": "2026-12-09T10:15:00", "risk_score": 0, "verdict": "SAFE", "flags": []},
        {"id": "TXN-902", "vpa": "hdfc.emi@hdfcbank", "channel": "EMI", "type": "DEBIT", "amount": 8500, "timestamp": "2026-12-09T11:30:00", "risk_score": 0, "verdict": "SAFE", "flags": []},
        {"id": "TXN-903", "vpa": "zepto@ybl", "channel": "UPI", "type": "DEBIT", "amount": 640, "timestamp": "2026-12-10T09:20:00", "risk_score": 0, "verdict": "SAFE", "flags": []},
    ],
    "audit_logs": [
        {"time": "2026-12-10T09:00:00", "event": "System armed — NPCI/RBI compliance rules active", "severity": "INFO"}
    ]
}

class TxRequest(BaseModel):
    vpa: str
    channel: str = "UPI"
    type: str = "DEBIT"
    amount: float
    new_device: bool = False
    timestamp: Optional[str] = None

class PayloadRequest(BaseModel):
    payload: str

class LockRequest(BaseModel):
    locked: bool
    reason: str = "Manual toggle"

@app.get("/api/state")
def get_state():
    return STATE

@app.post("/api/transactions")
def ingest_transaction(req: TxRequest):
    ts = req.timestamp or datetime.now().isoformat()
    tx_dict = req.model_dump()
    tx_dict["timestamp"] = ts

    if STATE["locked"]:
        entry = {"time": ts, "event": f"Blocked outbound {req.channel} ₹{req.amount} to {req.vpa} (Vault Locked)", "severity": "CRITICAL"}
        STATE["audit_logs"].insert(0, entry)
        return {"blocked": True, "reason": "Emergency Lockdown Active", "state": STATE}

    assessment = score_transaction(tx_dict, STATE["transactions"])
    record = {
        "id": f"TXN-{901 + len(STATE['transactions'])}",
        **tx_dict,
        **assessment
    }
    STATE["transactions"].insert(0, record)

    if assessment["auto_freeze"]:
        STATE["locked"] = True
        STATE["audit_logs"].insert(0, {
            "time": ts,
            "event": f"AUTO-LOCKDOWN triggered by {record['id']} ({', '.join(assessment['flags'])})",
            "severity": "CRITICAL"
        })
    elif assessment["verdict"] != "SAFE":
        STATE["audit_logs"].insert(0, {
            "time": ts,
            "event": f"Flagged {record['id']} (Score {assessment['risk_score']}): {', '.join(assessment['flags'])}",
            "severity": "WARNING"
        })

    return {"blocked": assessment["auto_freeze"], "record": record}

@app.post("/api/scan")
def scan_payload(req: PayloadRequest):
    res = analyze_payload(req.payload)
    if res["verdict"] != "SAFE":
        STATE["audit_logs"].insert(0, {
            "time": datetime.now().isoformat(),
            "event": f"Payload Threat [{res['category']}] Score {res['risk_score']}: {res['summary']}",
            "severity": res["verdict"]
        })
    return res

@app.post("/api/lock")
def set_lock(req: LockRequest):
    STATE["locked"] = req.locked
    STATE["audit_logs"].insert(0, {
        "time": datetime.now().isoformat(),
        "event": f"Emergency Lockdown {'ENABLED' if req.locked else 'RELEASED'} — {req.reason}",
        "severity": "CRITICAL" if req.locked else "INFO"
    })
    return {"locked": STATE["locked"]}
