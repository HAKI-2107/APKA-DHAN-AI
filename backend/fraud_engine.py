from datetime import datetime
from typing import List, Dict, Any
import math

SUSPICIOUS_VPA_TOKENS = {"lottery", "kyc", "refund", "prize", "support", "helpdesk", "claim", "cashback"}

def score_transaction(tx: Dict[str, Any], history: List[Dict[str, Any]]) -> Dict[str, Any]:
    score = 0
    flags = []
    amt = float(tx.get("amount", 0))
    vpa = str(tx.get("vpa", "")).lower()
    channel = str(tx.get("channel", "UPI")).upper()
    tx_type = str(tx.get("type", "DEBIT")).upper()
    hour = datetime.fromisoformat(tx["timestamp"]).hour if "timestamp" in tx else datetime.now().hour

    if tx_type == "COLLECT" and amt >= 2000:
        score += 45
        flags.append("High-value UPI Collect request")

    if any(tok in vpa for tok in SUSPICIOUS_VPA_TOKENS):
        score += 40
        flags.append(f"Deceptive VPA pattern ({vpa})")

    if 0 <= hour <= 4 and amt >= 10000:
        score += 30
        flags.append("Off-hours high-value transfer (00:00–04:59)")

    past_debits = [float(h["amount"]) for h in history if h.get("type") == "DEBIT"]
    if len(past_debits) >= 3:
        mean = sum(past_debits) / len(past_debits)
        std = math.sqrt(sum((x - mean) ** 2 for x in past_debits) / len(past_debits)) or 1.0
        z = (amt - mean) / std
        if z > 2.5 and amt > 15000:
            score += 35
            flags.append(f"Amount outlier ({z:.1f}σ above baseline)")

    recent_count = sum(1 for h in history[-5:] if h.get("channel") == channel)
    if recent_count >= 4 and amt >= 5000:
        score += 25
        flags.append("High-frequency burst activity")

    if tx.get("new_device") and amt >= 5000:
        score += 30
        flags.append("Unrecognized device fingerprint")

    score = min(score, 100)
    verdict = "CRITICAL" if score >= 75 else "WARNING" if score >= 40 else "SAFE"
    return {
        "risk_score": score,
        "verdict": verdict,
        "flags": flags,
        "auto_freeze": score >= 80
    }
