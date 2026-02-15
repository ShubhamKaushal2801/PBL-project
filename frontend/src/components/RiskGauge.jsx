import { Gauge } from 'lucide-react'

function getRiskLevel(score) {
  if (score < 33) return { label: 'Lower', color: 'risk-low', bg: 'bg-risk-low', text: 'text-risk-low' }
  if (score < 66) return { label: 'Moderate', color: 'risk-medium', bg: 'bg-risk-medium', text: 'text-risk-medium' }
  return { label: 'Higher', color: 'risk-high', bg: 'bg-risk-high', text: 'text-risk-high' }
}

export default function RiskGauge({ riskScore }) {
  const level = getRiskLevel(riskScore)
  const pct = Math.min(100, Math.max(0, Number(riskScore)))

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50 flex items-center gap-2">
        <Gauge className="w-5 h-5 text-clinical-600" />
        <h2 className="font-display font-semibold text-slate-800">Risk score</h2>
      </div>
      <div className="p-6">
        <div className="flex flex-col sm:flex-row sm:items-center gap-6">
          <div className="flex items-center gap-4 shrink-0">
            <div className={`w-24 h-24 rounded-full border-4 border-slate-200 flex items-center justify-center font-display font-bold text-2xl ${level.text}`}>
              {pct.toFixed(0)}
            </div>
            <div>
              <p className="text-3xl font-display font-bold text-slate-800">{pct.toFixed(1)}%</p>
              <p className={`text-sm font-medium ${level.text}`}>{level.label} risk</p>
            </div>
          </div>
          <div className="flex-1 min-w-0">
            <div className="h-3 rounded-full bg-slate-200 overflow-hidden">
              <div
                className={`h-full rounded-full ${level.bg} transition-all duration-500`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 mt-2">Type 2 Diabetes risk (0–100%)</p>
          </div>
        </div>
      </div>
    </section>
  )
}
