import { TrendingUp, CalendarClock, Wallet } from 'lucide-react'

const UPCOMING_EMIS = [
  { name: 'HDFC Consumer Durable EMI', due: '15 Dec 2026', amount: 8500, autopay: 'e-NACH Active' },
  { name: 'Education Loan Interest', due: '22 Dec 2026', amount: 4200, autopay: 'UPI AutoPay' },
  { name: 'Cloud & Dev Infrastructure', due: '01 Jan 2027', amount: 1499, autopay: 'Card Mandate' }
]

export default function AnalyticsHub({ transactions }) {
  const totalOutflow = transactions.reduce((acc, t) => acc + Number(t.amount || 0), 0)
  const byChannel = transactions.reduce((acc, t) => {
    acc[t.channel] = (acc[t.channel] || 0) + Number(t.amount || 0)
    return acc
  }, {})

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs uppercase mb-2">
            <span>Monitored Outflow</span>
            <Wallet className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-mono font-bold">₹{totalOutflow.toLocaleString('en-IN')}</div>
          <div className="text-xs text-slate-400 mt-1">Across {transactions.length} scored ledger events</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs uppercase mb-2">
            <span>SIP & Liquid Reserve</span>
            <TrendingUp className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-mono font-bold text-emerald-400">₹1,42,500</div>
          <div className="text-xs text-slate-400 mt-1">+11.4% XIRR · Sweep-shield protected</div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <div className="flex items-center justify-between text-slate-400 text-xs uppercase mb-2">
            <span>Scheduled Mandates</span>
            <CalendarClock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-mono font-bold">₹14,199</div>
          <div className="text-xs text-slate-400 mt-1">Next 30 days e-NACH & UPI AutoPay</div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4">Channel Volume Distribution</h3>
          <div className="space-y-3">
            {Object.entries(byChannel).map(([ch, val]) => {
              const pct = totalOutflow ? Math.round((val / totalOutflow) * 100) : 0
              return (
                <div key={ch}>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="font-mono">{ch}</span>
                    <span>₹{val.toLocaleString('en-IN')} ({pct}%)</span>
                  </div>
                  <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                    <div className="h-full bg-cyan-500" style={{ width: `${pct}%` }} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
          <h3 className="text-sm font-semibold mb-4">Upcoming EMI & Mandate Calendar</h3>
          <div className="divide-y divide-slate-800">
            {UPCOMING_EMIS.map((emi) => (
              <div key={emi.name} className="py-3 flex items-center justify-between text-sm">
                <div>
                  <div className="font-medium">{emi.name}</div>
                  <div className="text-xs text-slate-400">Due {emi.due} · {emi.autopay}</div>
                </div>
                <div className="font-mono font-semibold">₹{emi.amount.toLocaleString('en-IN')}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
