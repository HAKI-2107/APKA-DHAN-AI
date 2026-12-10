import { useState } from 'react'
import { Send, Filter } from 'lucide-react'

export default function LedgerMonitor({ transactions, locked, apiBase, onRefresh }) {
  const [filter, setFilter] = useState('ALL')
  const [vpa, setVpa] = useState('merchant@okaxis')
  const [amount, setAmount] = useState('2400')
  const [channel, setChannel] = useState('UPI')
  const [txType, setTxType] = useState('DEBIT')
  const [newDevice, setNewDevice] = useState(false)
  const [statusMsg, setStatusMsg] = useState('')

  const filtered = filter === 'ALL'
    ? transactions
    : transactions.filter((t) => t.channel === filter || t.verdict === filter)

  const simulateTx = async (e) => {
    e.preventDefault()
    setStatusMsg('')
    const res = await fetch(`${apiBase}/api/transactions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        vpa,
        channel,
        type: txType,
        amount: parseFloat(amount),
        new_device: newDevice
      })
    })
    const data = await res.json()
    if (data.blocked) {
      setStatusMsg(`BLOCKED: ${data.reason || 'High-risk anomaly triggered auto-lockdown'}`)
    } else {
      setStatusMsg(`Processed ${data.record.id} — Risk ${data.record.risk_score}/100 (${data.record.verdict})`)
    }
    onRefresh()
  }

  return (
    <div className="space-y-6">
      <form onSubmit={simulateTx} className="bg-slate-900 border border-slate-800 rounded-xl p-5">
        <div className="text-sm font-semibold mb-3 text-slate-200">Live Transaction Injector</div>
        <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
          <input
            value={vpa}
            onChange={(e) => setVpa(e.target.value)}
            placeholder="Payee VPA"
            className="md:col-span-2 bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm font-mono"
            required
          />
          <input
            type="number"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            placeholder="Amount ₹"
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm font-mono"
            required
          />
          <select value={channel} onChange={(e) => setChannel(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm">
            <option value="UPI">UPI</option>
            <option value="NEFT">NEFT</option>
            <option value="CARD">CARD</option>
            <option value="EMI">EMI</option>
          </select>
          <select value={txType} onChange={(e) => setTxType(e.target.value)} className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm">
            <option value="DEBIT">DEBIT</option>
            <option value="COLLECT">COLLECT</option>
          </select>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 bg-cyan-600 hover:bg-cyan-500 text-white rounded-lg px-4 py-2 text-sm font-medium"
          >
            <Send className="w-4 h-4" />
            Execute
          </button>
        </div>
        <div className="mt-3 flex items-center justify-between text-xs text-slate-400">
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={newDevice} onChange={(e) => setNewDevice(e.target.checked)} />
            Simulate unrecognized device fingerprint
          </label>
          {statusMsg && <span className={locked ? 'text-red-400 font-medium' : 'text-cyan-400'}>{statusMsg}</span>}
        </div>
      </form>

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="p-4 border-b border-slate-800 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-sm font-semibold">
            <Filter className="w-4 h-4 text-slate-400" />
            Real-Time Ledger ({filtered.length})
          </div>
          <div className="flex gap-1.5">
            {['ALL', 'UPI', 'NEFT', 'EMI', 'CRITICAL', 'WARNING'].map((tag) => (
              <button
                key={tag}
                onClick={() => setFilter(tag)}
                className={`px-2.5 py-1 rounded text-xs font-medium ${
                  filter === tag ? 'bg-cyan-600 text-white' : 'bg-slate-800 text-slate-400 hover:text-slate-200'
                }`}
              >
                {tag}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/60 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-4 py-3">VPA / Counterparty</th>
                <th className="px-4 py-3">Channel</th>
                <th className="px-4 py-3">Amount</th>
                <th className="px-4 py-3">Risk</th>
                <th className="px-4 py-3">Flags</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {filtered.map((tx) => (
                <tr key={tx.id} className="hover:bg-slate-800/40">
                  <td className="px-4 py-3 font-mono text-xs text-slate-400">{tx.id}</td>
                  <td className="px-4 py-3 font-mono text-xs">{tx.vpa}</td>
                  <td className="px-4 py-3 text-xs">{tx.channel} · {tx.type}</td>
                  <td className="px-4 py-3 font-mono font-semibold">₹{Number(tx.amount).toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                      tx.verdict === 'CRITICAL'
                        ? 'bg-red-500/20 text-red-400'
                        : tx.verdict === 'WARNING'
                        ? 'bg-amber-500/20 text-amber-400'
                        : 'bg-emerald-500/20 text-emerald-400'
                    }`}>
                      {tx.risk_score} · {tx.verdict}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-xs text-slate-400">
                    {tx.flags?.length ? tx.flags.join('; ') : 'Baseline verified'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
