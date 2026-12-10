import { useEffect, useState, useCallback } from 'react'
import { Shield, Lock, Unlock, Radar, ListOrdered, PieChart, FileCheck2, RefreshCw } from 'lucide-react'
import ThreatRadar from './components/ThreatRadar.jsx'
import LedgerMonitor from './components/LedgerMonitor.jsx'
import AnalyticsHub from './components/AnalyticsHub.jsx'
import AuditCompliance from './components/AuditCompliance.jsx'

const API_BASE = import.meta.env.VITE_API_BASE || 'http://127.0.0.1:8000'
const IDLE_LIMIT_MS = 15 * 60 * 1000

export default function App() {
  const [tab, setTab] = useState('radar')
  const [state, setState] = useState({ locked: false, transactions: [], audit_logs: [] })
  const [offline, setOffline] = useState(false)

  const fetchState = useCallback(async () => {
    try {
      const res = await fetch(`${API_BASE}/api/state`)
      const data = await res.json()
      setState(data)
      setOffline(false)
    } catch {
      setOffline(true)
    }
  }, [])

  const toggleLock = useCallback(async (nextLocked, reason = 'Manual dashboard kill switch') => {
    try {
      await fetch(`${API_BASE}/api/lock`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ locked: nextLocked, reason })
      })
      fetchState()
    } catch {
      setState((prev) => ({ ...prev, locked: nextLocked }))
    }
  }, [fetchState])

  useEffect(() => {
    fetchState()
    const poll = setInterval(fetchState, 4000)
    return () => clearInterval(poll)
  }, [fetchState])

  useEffect(() => {
    let timer = setTimeout(() => toggleLock(true, '15-minute inactivity timeout'), IDLE_LIMIT_MS)
    const reset = () => {
      clearTimeout(timer)
      timer = setTimeout(() => toggleLock(true, '15-minute inactivity timeout'), IDLE_LIMIT_MS)
    }
    window.addEventListener('mousemove', reset)
    window.addEventListener('keydown', reset)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('mousemove', reset)
      window.removeEventListener('keydown', reset)
    }
  }, [toggleLock])

  const nav = [
    { id: 'radar', label: 'Threat Radar', icon: Radar },
    { id: 'ledger', label: 'Ledger Monitor', icon: ListOrdered },
    { id: 'analytics', label: 'Analytics & EMIs', icon: PieChart },
    { id: 'audit', label: 'Compliance & Logs', icon: FileCheck2 }
  ]

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      {state.locked && (
        <div className="bg-red-600 text-white px-4 py-2.5 text-sm font-medium flex items-center justify-between">
          <span>EMERGENCY VAULT LOCKDOWN ACTIVE — All outbound UPI, NEFT, and Card debits are frozen.</span>
          <button
            onClick={() => toggleLock(false, 'Operator verified identity & released lock')}
            className="px-3 py-1 rounded bg-white text-red-700 text-xs font-bold hover:bg-red-50"
          >
            Release Lockdown
          </button>
        </div>
      )}

      <header className="border-b border-slate-800 bg-slate-900/70 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-3.5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/15 border border-cyan-500/30">
              <Shield className="w-6 h-6 text-cyan-400" />
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight">APKA DHAN AI</h1>
              <p className="text-xs text-slate-400">
                Autonomous UPI & Financial Threat Defense · {offline ? 'Backend Offline' : 'Engine Armed'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={fetchState}
              title="Sync state"
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={() => toggleLock(!state.locked)}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition ${
                state.locked
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-red-600 hover:bg-red-500 text-white'
              }`}
            >
              {state.locked ? <Unlock className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
              {state.locked ? 'Unlock Vault' : 'Emergency Kill Switch'}
            </button>
          </div>
        </div>

        <nav className="max-w-6xl mx-auto px-4 flex gap-1 overflow-x-auto">
          {nav.map((item) => {
            const Icon = item.icon
            return (
              <button
                key={item.id}
                onClick={() => setTab(item.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border-b-2 transition ${
                  tab === item.id
                    ? 'border-cyan-400 text-cyan-400'
                    : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-4 h-4" />
                {item.label}
              </button>
            )
          })}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-6">
        {tab === 'radar' && <ThreatRadar apiBase={API_BASE} onRefresh={fetchState} />}
        {tab === 'ledger' && (
          <LedgerMonitor
            transactions={state.transactions}
            locked={state.locked}
            apiBase={API_BASE}
            onRefresh={fetchState}
          />
        )}
        {tab === 'analytics' && <AnalyticsHub transactions={state.transactions} />}
        {tab === 'audit' && <AuditCompliance logs={state.audit_logs} />}
      </main>
    </div>
  )
}
