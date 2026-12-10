import { useState } from 'react'
import { ShieldAlert, ScanSearch, Zap, CheckCircle2, AlertTriangle } from 'lucide-react'

const PRESETS = [
  { label: 'Phishing KYC APK SMS', value: 'Dear Customer, your SBI YONO KYC expires today. Install http://bit.ly/sbi-kyc-update.apk immediately.' },
  { label: 'Malicious UPI Collect QR', value: 'upi://pay?pa=win.cashback.prize@ybl&pn=RewardCenter&am=25000&mode=02' },
  { label: 'Legitimate IRCTC UPI', value: 'upi://pay?pa=irctc@upi&pn=IRCTC%20Web&am=1280&cu=INR' }
]

export default function ThreatRadar({ apiBase, onRefresh }) {
  const [payload, setPayload] = useState(PRESETS[0].value)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  const runScan = async (e) => {
    e.preventDefault()
    if (!payload.trim()) return
    setLoading(true)
    try {
      const res = await fetch(`${apiBase}/api/scan`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ payload })
      })
      const data = await res.json()
      setResult(data)
      onRefresh()
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <ScanSearch className="w-5 h-5 text-cyan-400" />
            <h2 className="text-lg font-semibold">UPI Intent & Phishing Payload Inspector</h2>
          </div>
          <div className="flex flex-wrap gap-2">
            {PRESETS.map((p) => (
              <button
                key={p.label}
                type="button"
                onClick={() => setPayload(p.value)}
                className="text-xs px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700"
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={runScan} className="space-y-4">
          <textarea
            rows={3}
            value={payload}
            onChange={(e) => setPayload(e.target.value)}
            placeholder="Paste raw upi:// QR string, suspicious SMS, or APK URL..."
            className="w-full rounded-lg bg-slate-950 border border-slate-800 p-3 text-sm font-mono text-slate-200 focus:outline-none focus:border-cyan-500"
          />
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-cyan-600 hover:bg-cyan-500 text-sm font-medium text-white disabled:opacity-50"
          >
            <Zap className="w-4 h-4" />
            {loading ? 'Analyzing Payload...' : 'Inspect Payload'}
          </button>
        </form>
      </div>

      {result && (
        <div className={`border rounded-xl p-6 ${
          result.verdict === 'CRITICAL'
            ? 'bg-red-950/30 border-red-700/60'
            : result.verdict === 'WARNING'
            ? 'bg-amber-950/30 border-amber-700/60'
            : 'bg-emerald-950/30 border-emerald-700/60'
        }`}>
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              {result.verdict === 'SAFE' ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-400" />
              ) : (
                <ShieldAlert className="w-6 h-6 text-red-400" />
              )}
              <div>
                <div className="text-xs uppercase tracking-wider text-slate-400">Threat Classification</div>
                <div className="text-xl font-bold">{result.category} — {result.verdict}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-slate-400">Risk Score</div>
              <div className="text-3xl font-mono font-bold">{result.risk_score}/100</div>
            </div>
          </div>

          <p className="text-sm text-slate-200 mb-4">{result.summary}</p>

          {result.flags?.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-xs font-semibold uppercase text-slate-400">Triggered Heuristics</div>
              {result.flags.map((f, idx) => (
                <div key={idx} className="flex items-center gap-2 text-sm text-amber-300">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{f}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
