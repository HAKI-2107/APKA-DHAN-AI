import { ShieldCheck, FileText } from 'lucide-react'

const CONTROLS = [
  { code: 'NPCI-UPI-04', title: 'Collect-Request Velocity & VPA Deception Filter', status: 'ENFORCED' },
  { code: 'RBI-CSF-12', title: '15-Minute Inactivity Session Auto-Lockdown', status: 'ENFORCED' },
  { code: 'CERT-IN-06', title: 'Immutable Timestamped Incident Audit Trail', status: 'ENFORCED' },
  { code: 'DPDP-2023', title: 'Zero-Retention Ephemeral Payload Inspection', status: 'ENFORCED' }
]

export default function AuditCompliance({ logs }) {
  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {CONTROLS.map((c) => (
          <div key={c.code} className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-center justify-between">
            <div>
              <div className="text-xs font-mono text-cyan-400">{c.code}</div>
              <div className="text-sm font-medium mt-0.5">{c.title}</div>
            </div>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-emerald-500/15 text-emerald-400 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              {c.status}
            </span>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="flex items-center gap-2 text-sm font-semibold mb-4">
          <FileText className="w-4 h-4 text-cyan-400" />
          Security Audit Log ({logs.length})
        </div>
        <div className="space-y-2.5 max-h-96 overflow-y-auto">
          {logs.map((log, i) => (
            <div key={i} className="p-3 rounded-lg bg-slate-950 border border-slate-800 flex items-start justify-between gap-4 text-xs">
              <div className="space-y-1">
                <span className={`px-2 py-0.5 rounded font-semibold ${
                  log.severity === 'CRITICAL'
                    ? 'bg-red-500/20 text-red-400'
                    : log.severity === 'WARNING'
                    ? 'bg-amber-500/20 text-amber-400'
                    : 'bg-slate-800 text-slate-300'
                }`}>
                  {log.severity}
                </span>
                <p className="text-slate-200 text-sm pt-1">{log.event}</p>
              </div>
              <span className="font-mono text-slate-500 shrink-0">{log.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
