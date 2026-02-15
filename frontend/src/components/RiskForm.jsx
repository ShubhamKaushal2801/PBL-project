import { useState } from 'react'
import { Send } from 'lucide-react'

const initial = {
  age: '',
  bmi: '',
  hba1c: '',
  clinical_notes: '',
}

export default function RiskForm({ onSubmit, loading }) {
  const [form, setForm] = useState(initial)

  function handleChange(e) {
    const { name, value } = e.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  function handleSubmit(e) {
    e.preventDefault()
    const payload = {
      age: Number(form.age),
      bmi: Number(form.bmi),
      hba1c: Number(form.hba1c),
      clinical_notes: form.clinical_notes.trim(),
    }
    if (Number.isNaN(payload.age) || Number.isNaN(payload.bmi) || Number.isNaN(payload.hba1c)) return
    onSubmit(payload)
  }

  return (
    <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-slate-100 bg-slate-50/50">
        <h2 className="font-display font-semibold text-slate-800">Patient data</h2>
        <p className="text-sm text-slate-500 mt-0.5">
          Age, BMI, HbA1c, and optional clinical notes for Type 2 Diabetes risk assessment.
        </p>
      </div>
      <form onSubmit={handleSubmit} className="p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <label className="block">
            <span className="block text-sm font-medium text-slate-700 mb-1">Age (years)</span>
            <input
              type="number"
              name="age"
              min={1}
              max={120}
              value={form.age}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-clinical-500 focus:ring-2 focus:ring-clinical-500/20 outline-none transition"
              placeholder="e.g. 52"
            />
          </label>
          <label className="block">
            <span className="block text-sm font-medium text-slate-700 mb-1">BMI (kg/m²)</span>
            <input
              type="number"
              name="bmi"
              min={10}
              max={80}
              step={0.1}
              value={form.bmi}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-clinical-500 focus:ring-2 focus:ring-clinical-500/20 outline-none transition"
              placeholder="e.g. 28.5"
            />
          </label>
          <label className="block">
            <span className="block text-sm font-medium text-slate-700 mb-1">HbA1c (%)</span>
            <input
              type="number"
              name="hba1c"
              min={3}
              max={20}
              step={0.1}
              value={form.hba1c}
              onChange={handleChange}
              required
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-clinical-500 focus:ring-2 focus:ring-clinical-500/20 outline-none transition"
              placeholder="e.g. 5.9"
            />
          </label>
        </div>
        <label className="block">
          <span className="block text-sm font-medium text-slate-700 mb-1">Clinical notes</span>
          <textarea
            name="clinical_notes"
            value={form.clinical_notes}
            onChange={handleChange}
            rows={4}
            maxLength={8000}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-slate-800 focus:border-clinical-500 focus:ring-2 focus:ring-clinical-500/20 outline-none transition resize-y min-h-[100px]"
            placeholder="e.g. Family history of diabetes, increased thirst, fatigue, no current medications."
          />
          <p className="text-xs text-slate-500 mt-1">Optional. Symptoms, history, observations.</p>
        </label>
        <div className="pt-1">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-clinical-600 text-white font-medium hover:bg-clinical-700 focus:ring-2 focus:ring-clinical-500 focus:ring-offset-2 disabled:opacity-60 disabled:cursor-not-allowed transition"
          >
            {loading ? (
              <>
                <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                Assessing risk…
              </>
            ) : (
              <>
                <Send className="w-4 h-4" />
                Get risk assessment
              </>
            )}
          </button>
        </div>
      </form>
    </section>
  )
}
