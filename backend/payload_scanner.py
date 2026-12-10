import os
import re
import json
from urllib.parse import urlparse, parse_qs
from google import genai
from google.genai import types

MALICIOUS_DOMAINS = {"bit.ly", "tinyurl.com", "ngrok-free.app", "rb.gy", "is.gd"}
DANGEROUS_EXT = (".apk", ".exe", ".scr", ".bat")

def inspect_upi_uri(uri: str) -> dict:
    parsed = urlparse(uri)
    params = parse_qs(parsed.query)
    pa = params.get("pa", [""])[0]
    pn = params.get("pn", [""])[0]
    am = params.get("am", ["0"])[0]
    mode = params.get("mode", [""])[0]
    flags = []
    score = 0

    if parsed.scheme != "upi":
        return {"valid_upi": False, "flags": ["Non-UPI URI scheme"], "risk_score": 50}
    if any(k in pa.lower() for k in ("refund", "prize", "kyc", "verify", "reward")):
        score += 55
        flags.append("Social-engineering VPA handle")
    if float(am or 0) >= 10000:
        score += 25
        flags.append(f"Pre-filled high amount (₹{am})")
    if mode in ("02", "04"):
        score += 20
        flags.append("Intent/QR collect trigger mode")

    return {
        "valid_upi": True,
        "payee_vpa": pa,
        "payee_name": pn,
        "amount": am,
        "risk_score": min(score, 100),
        "flags": flags
    }

def analyze_payload(raw_text: str) -> dict:
    text = raw_text.strip()
    local_flags = []
    base_score = 0

    if text.lower().startswith("upi://"):
        upi_res = inspect_upi_uri(text)
        local_flags.extend(upi_res["flags"])
        base_score = max(base_score, upi_res["risk_score"])

    urls = re.findall(r"https?://[^\s]+", text)
    for u in urls:
        host = urlparse(u).netloc.lower()
        if any(d in host for d in MALICIOUS_DOMAINS):
            base_score += 45
            local_flags.append(f"Shortened/tunnel redirector ({host})")
        if u.lower().endswith(DANGEROUS_EXT):
            base_score += 70
            local_flags.append("Direct executable/APK download link")

    if re.search(r"(anydesk|teamviewer|rustdesk|quicksupport|apk|kyc.*expire|account.*block)", text, re.I):
        base_score += 50
        local_flags.append("Remote-access / KYC panic lure")

    api_key = os.getenv("GEMINI_API_KEY")
    ai_summary = "Heuristic scan completed."
    ai_category = "SUSPICIOUS" if base_score >= 40 else "BENIGN"

    if api_key:
        try:
            client = genai.Client(api_key=api_key)
            prompt = (
                "Analyze this Indian fintech/SMS/UPI payload for fraud. "
                "Return strict JSON with keys: category (SAFE|PHISHING|COLLECT_TRAP|MALWARE_APK), "
                "ai_risk_delta (int -10 to 40), and concise_reason (max 20 words).\n"
                f"Payload: {text}"
            )
            resp = client.models.generate_content(
                model="gemini-2.5-flash",
                contents=prompt,
                config=types.GenerateContentConfig(response_mime_type="application/json")
            )
            parsed = json.loads(resp.text)
            ai_category = parsed.get("category", ai_category)
            base_score += int(parsed.get("ai_risk_delta", 0))
            ai_summary = parsed.get("concise_reason", ai_summary)
        except Exception:
            pass

    final_score = max(0, min(base_score, 100))
    return {
        "risk_score": final_score,
        "verdict": "CRITICAL" if final_score >= 75 else "WARNING" if final_score >= 40 else "SAFE",
        "category": ai_category,
        "flags": local_flags,
        "summary": ai_summary
    }
