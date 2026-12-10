import sys
import httpx

BASE = "http://127.0.0.1:8000"

SCENARIOS = {
    "safe": ("/api/transactions", {"vpa": "irctc@upi", "channel": "UPI", "type": "DEBIT", "amount": 1280}),
    "collect": ("/api/transactions", {"vpa": "kyc.refund.claim@okicici", "channel": "UPI", "type": "COLLECT", "amount": 14999, "new_device": True}),
    "midnight": ("/api/transactions", {"vpa": "unknown9921@axl", "channel": "NEFT", "type": "DEBIT", "amount": 85000, "timestamp": "2026-12-10T02:30:00", "new_device": True}),
    "sms": ("/api/scan", {"payload": "Dear Customer, your SBI YONO KYC expires today. Install http://bit.ly/sbi-kyc-update.apk or call support."}),
    "qr": ("/api/scan", {"payload": "upi://pay?pa=win.cashback.prize@ybl&pn=RewardCenter&am=25000&mode=02"}),
}

if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "collect"
    if mode not in SCENARIOS:
        print(f"Usage: python simulator_cli.py [{'|'.join(SCENARIOS.keys())}]")
        sys.exit(1)
    path, body = SCENARIOS[mode]
    r = httpx.post(BASE + path, json=body, timeout=15)
    print(r.status_code, r.json())
