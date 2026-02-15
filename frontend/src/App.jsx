import { useState } from 'react'
import { Activity, Stethoscope } from 'lucide-react'
import RiskForm from './components/RiskForm'
import RiskGauge from './components/RiskGauge'
import ClinicalInsights from './components/ClinicalInsights'

const API_BASE = '/api'

export default function App() {
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  async function handleSubmit(payload) {
    setError(null)
    setResult(null)
    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/predict_diabetes_risk`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.detail || res.statusText)
      setResult(data)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen font-sans">
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-4xl mx-auto px-4 py-4 flex items-center gap-3">
          <div className="p-2 rounded-xl bg-clinical-100 text-clinical-700">
            <Stethoscope className="w-6 h-6" />
          </div>
          <div>
            <h1 className="font-display font-semibold text-slate-800 text-lg">
              Diabetes Risk Assessment
            </h1>
            <p className="text-sm text-slate-500">AI-powered, explainable risk prediction</p>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8 space-y-8">
        <RiskForm onSubmit={handleSubmit} loading={loading} />

        {error && (
          <div
            className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm"
            role="alert"
          >
            {error}
          </div>
        )}

        {result && (
          <>
            <RiskGauge riskScore={result.risk_score} />
            <ClinicalInsights explanation={result.personalized_explanation} />
          </>
        )}
      </main>

      <footer className="border-t border-slate-200 mt-12 py-6">
        <div className="max-w-4xl mx-auto px-4 flex items-center justify-center gap-2 text-slate-500 text-sm">
          <Activity className="w-4 h-4 text-clinical-500" />
          <span>For educational and decision-support use only. Not a substitute for medical advice.</span>
        </div>
      </footer>
    </div>
  )
}
