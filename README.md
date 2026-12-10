# Apka Dhan AI

Real-time UPI transaction risk scoring, phishing/QR payload inspection, and automated vault lockdown engine built with FastAPI, Gemini API, and React.

## Architecture

```text
APKA-DHAN-AI/
├── backend/
│   ├── main.py             # FastAPI REST engine & stateful incident ledger
│   ├── fraud_engine.py     # Z-score outlier, velocity, VPA & off-hours risk scorer
│   ├── payload_scanner.py  # UPI intent parser, APK/redirector filter & Gemini classifier
│   ├── simulator_cli.py    # Terminal attack & transaction injection utility
│   └── Dockerfile          # Cloud Run / container deployment config
└── frontend/
    └── src/
        ├── App.jsx         # Kill switch, 15-min inactivity lock & polling loop
        └── components/
            ├── ThreatRadar.jsx      # UPI QR & SMS payload inspector
            ├── LedgerMonitor.jsx    # Live transaction simulator & filterable ledger
            ├── AnalyticsHub.jsx     # Channel volume breakdown & EMI schedule
            └── AuditCompliance.jsx  # NPCI/RBI control checklist & incident log
