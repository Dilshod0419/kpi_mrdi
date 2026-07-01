import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ChevronLeft, ChevronRight, Save, X, Minus, Plus } from 'lucide-react'
import api from '../api'

const SECTIONS = [
  { title: 'Tizimlar barqarorligi', weight: '25%', color: 'amber', emoji: '🖥️',
    fields: [
      { key: 'uptime_score',          label: 'Axborot tizimlarining ishlash vaqti (uptime)', max: 10, hint: '99%+ → 10 ball' },
      { key: 'server_stability_score',label: 'Serverlar barqarorligi',                       max: 5,  hint: 'Nosozliklar minimal → 5 ball' },
      { key: 'issue_resolution_score',label: 'Texnik muammolarni hal qilish tezligi',        max: 10, hint: 'Muddatida hal → 10 ball' },
    ]},
  { title: 'Raqamlashtirish darajasi', weight: '20%', color: 'orange', emoji: '💻',
    fields: [
      { key: 'digitization_ratio_score', label: 'Raqamlashtirilgan jarayonlar ulushi',        max: 10, hint: 'Ulushi yuqori → 10 ball' },
      { key: 'new_it_services_score',    label: 'Yangi joriy etilgan IT xizmatlar soni',      max: 5,  hint: 'Xizmatlar soniga qarab' },
      { key: 'paper_reduction_score',    label: 'Qog\'oz hujjatlarni qisqartirish darajasi', max: 5,  hint: 'Kamaygan → 5 ball' },
    ]},
  { title: 'Foydalanuvchilar bilan ishlash', weight: '15%', color: 'emerald', emoji: '👥',
    fields: [
      { key: 'user_growth_score',      label: 'Foydalanuvchilar sonining o\'sishi',       max: 5, hint: 'Soni oshsa → 5 ball' },
      { key: 'user_satisfaction_score',label: 'Foydalanuvchi qoniqish darajasi',          max: 5, hint: 'So\'rovnoma asosida' },
      { key: 'request_speed_score',    label: 'Murojaatlarni ko\'rib chiqish tezligi',    max: 5, hint: 'Tezkor hal → 5 ball' },
    ]},
  { title: 'Innovatsion faoliyat', weight: '15%', color: 'yellow', emoji: '🚀',
    fields: [
      { key: 'new_projects_score',    label: 'Yangi IT loyiha yoki startaplar soni',  max: 5, hint: 'Amaliy natija → 5 ball' },
      { key: 'new_technologies_score',label: 'Joriy etilgan texnologiyalar soni',     max: 5, hint: 'Samarali tatbiq → 5 ball' },
      { key: 'initiatives_score',     label: 'Tashabbus va takliflar soni',           max: 5, hint: 'Amaliy ahamiyatli → 5 ball' },
    ]},
  { title: 'Axborot xavfsizligi', weight: '15%', color: 'red', emoji: '🔐',
    fields: [
      { key: 'security_incidents_score',label: 'Xavfsizlik hodisalari soni',              max: 5, hint: 'Hodisalar kam → 5 ball' },
      { key: 'data_protection_score',   label: 'Ma\'lumotlarni himoya qilish darajasi',  max: 5, hint: 'Audit natijasiga ko\'ra' },
      { key: 'backup_score',            label: 'Zaxira nusxa olish tizimi ishlashi',     max: 5, hint: 'To\'liq va o\'z vaqtida → 5 ball' },
    ]},
  { title: 'Intizom va rivojlanish', weight: '10%', color: 'teal', emoji: '📈',
    fields: [
      { key: 'discipline_score',label: 'Ish intizomi',              max: 3, hint: 'Buzilishlar yo\'q → 3 ball' },
      { key: 'training_score',  label: 'Malaka oshirish faoliyati', max: 4, hint: 'Faol qatnashgan → 4 ball' },
      { key: 'teamwork_score',  label: 'Jamoaviy ishlash darajasi', max: 3, hint: 'Rahbar bahosi asosida' },
    ]},
]

const COLORS = {
  amber:   { border: 'border-amber-400',   bg: 'bg-amber-50',   bar: 'bg-amber-500',   tab: 'bg-amber-600 text-white',   ring: 'ring-amber-200' },
  orange:  { border: 'border-orange-400',  bg: 'bg-orange-50',  bar: 'bg-orange-500',  tab: 'bg-orange-600 text-white',  ring: 'ring-orange-200' },
  emerald: { border: 'border-emerald-400', bg: 'bg-emerald-50', bar: 'bg-emerald-500', tab: 'bg-emerald-600 text-white', ring: 'ring-emerald-200' },
  yellow:  { border: 'border-yellow-400',  bg: 'bg-yellow-50',  bar: 'bg-yellow-500',  tab: 'bg-yellow-600 text-white',  ring: 'ring-yellow-200' },
  red:     { border: 'border-red-400',     bg: 'bg-red-50',     bar: 'bg-red-500',     tab: 'bg-red-600 text-white',     ring: 'ring-red-200' },
  teal:    { border: 'border-teal-400',    bg: 'bg-teal-50',    bar: 'bg-teal-500',    tab: 'bg-teal-600 text-white',    ring: 'ring-teal-200' },
}

const PERIODS = ['2024-Q1','2024-Q2','2024-Q3','2024-Q4','2025-Q1','2025-Q2','2025-Q3','2025-Q4']

const initScores = () => Object.fromEntries(SECTIONS.flatMap(s => s.fields.map(f => [f.key, 0])))

export default function KpiForm() {
  const navigate = useNavigate()
  const [employees, setEmployees] = useState([])
  const [form, setForm]     = useState({ employee_id: '', period: '', period_type: 'quarterly', notes: '' })
  const [scores, setScores] = useState(initScores())
  const [saving, setSaving] = useState(false)
  const [active, setActive] = useState(0)

  useEffect(() => { api.get('/employees').then(r => setEmployees(r.data.filter(e => e.is_active))) }, [])

  const total = Object.values(scores).reduce((a, b) => a + Number(b), 0)
  const grade = total >= 90 ? 'A+' : total >= 75 ? 'A' : total >= 60 ? 'B' : 'C'
  const gradeStyle = { 'A+': 'text-emerald-600 bg-emerald-50 ring-emerald-200', 'A': 'text-amber-600 bg-amber-50 ring-amber-200', 'B': 'text-orange-600 bg-orange-50 ring-orange-200', 'C': 'text-red-600 bg-red-50 ring-red-200' }

  function setScore(key, val, max) {
    setScores(s => ({ ...s, [key]: Math.min(max, Math.max(0, Number(val) || 0)) }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!form.employee_id || !form.period) return alert('Xodim va davr majburiy')
    setSaving(true)
    try { await api.post('/kpi', { ...form, ...scores }); navigate('/kpi') }
    catch (err) { alert(err.response?.data?.message || 'Xatolik') }
    finally { setSaving(false) }
  }

  const secScore = (sec) => sec.fields.reduce((s, f) => s + (scores[f.key] || 0), 0)
  const secMax   = (sec) => sec.fields.reduce((s, f) => s + f.max, 0)

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div>
        <h2 className="page-title">KPI Ball Kiritish</h2>
        <p className="page-sub">Xodim faoliyatini 6 yo'nalish bo'yicha baholang</p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Asosiy */}
        <div className="card p-5">
          <h3 className="font-bold text-slate-800 mb-4">Asosiy ma'lumotlar</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="label">Xodim *</label>
              <select value={form.employee_id} onChange={e => setForm({ ...form, employee_id: e.target.value })} className="input" required>
                <option value="">— Xodimni tanlang —</option>
                {employees.map(e => <option key={e.id} value={e.id}>{e.full_name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Davr *</label>
              <select value={form.period} onChange={e => setForm({ ...form, period: e.target.value })} className="input" required>
                <option value="">— Davrni tanlang —</option>
                {PERIODS.map(p => <option key={p} value={p}>{p}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Davr turi</label>
              <select value={form.period_type} onChange={e => setForm({ ...form, period_type: e.target.value })} className="input">
                <option value="monthly">Oylik</option>
                <option value="quarterly">Choraklik</option>
                <option value="yearly">Yillik</option>
              </select>
            </div>
          </div>
        </div>

        {/* Section tabs */}
        <div className="card p-2 flex gap-1.5 overflow-x-auto">
          {SECTIONS.map((sec, i) => {
            const sc = secScore(sec), mx = secMax(sec)
            const pct = sc / mx
            const isActive = active === i
            return (
              <button key={i} type="button" onClick={() => setActive(i)}
                className={`flex-1 min-w-[90px] px-3 py-2.5 rounded-xl text-xs font-semibold transition-all duration-150
                  ${isActive ? COLORS[sec.color].tab + ' shadow-sm' : 'text-slate-500 hover:bg-slate-100'}`}>
                <div className="text-base mb-0.5">{sec.emoji}</div>
                <div className="truncate">{sec.weight}</div>
                <div className={`text-[10px] mt-0.5 font-bold ${isActive ? 'text-white/80' : pct >= 0.8 ? 'text-emerald-600' : pct >= 0.5 ? 'text-amber-600' : 'text-red-500'}`}>
                  {sc.toFixed(1)}/{mx}
                </div>
              </button>
            )
          })}
        </div>

        {/* Active section */}
        {SECTIONS.map((sec, i) => i === active && (
          <div key={sec.title} className={`card overflow-hidden border-l-4 ${COLORS[sec.color].border}`}>
            <div className={`px-6 py-4 border-b border-slate-100 flex items-center justify-between ${COLORS[sec.color].bg}`}>
              <div className="flex items-center gap-3">
                <span className="text-2xl">{sec.emoji}</span>
                <div>
                  <h3 className="font-bold text-slate-800">{sec.title}</h3>
                  <p className="text-xs text-slate-500">Og'irlik: {sec.weight} · Maks: {secMax(sec)} ball</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-3xl font-black text-slate-800">{secScore(sec).toFixed(1)}</p>
                <p className="text-xs text-slate-400">/ {secMax(sec)} ball</p>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {sec.fields.map(f => {
                const val = scores[f.key] || 0
                const pct = (val / f.max) * 100
                const barCls = pct >= 80 ? 'bg-emerald-500' : pct >= 50 ? COLORS[sec.color].bar : pct > 0 ? 'bg-amber-400' : 'bg-slate-200'
                return (
                  <div key={f.key}>
                    <div className="flex items-start justify-between gap-4 mb-3">
                      <div className="flex-1">
                        <p className="text-sm font-semibold text-slate-700">{f.label}</p>
                        <p className="text-xs text-slate-400 mt-0.5">{f.hint}</p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button type="button" onClick={() => setScore(f.key, val - 0.5, f.max)}
                          className="w-8 h-8 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-500 transition shadow-sm">
                          <Minus size={13} />
                        </button>
                        <input type="number" min={0} max={f.max} step={0.5} value={val}
                          onChange={e => setScore(f.key, e.target.value, f.max)}
                          className="w-16 border border-stone-200 rounded-xl px-2 py-2 text-sm text-center font-bold focus:outline-none focus:ring-2 focus:ring-amber-400/30 focus:border-amber-400 bg-white shadow-sm" />
                        <button type="button" onClick={() => setScore(f.key, val + 0.5, f.max)}
                          className="w-8 h-8 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 flex items-center justify-center text-slate-500 transition shadow-sm">
                          <Plus size={13} />
                        </button>
                        <span className="text-xs text-slate-400 w-8 text-right">/{f.max}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="flex-1 bg-slate-100 rounded-full h-2.5 overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-300 ${barCls}`} style={{ width: `${pct}%` }} />
                      </div>
                      <span className="text-xs font-semibold text-slate-500 w-8 text-right">{pct.toFixed(0)}%</span>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="px-6 py-3 border-t border-slate-100 bg-slate-50/50 flex justify-between">
              <button type="button" onClick={() => setActive(Math.max(0, i - 1))} disabled={i === 0}
                className="btn-secondary py-2 text-xs disabled:opacity-30"><ChevronLeft size={14} /> Oldingi</button>
              <button type="button" onClick={() => setActive(Math.min(SECTIONS.length - 1, i + 1))} disabled={i === SECTIONS.length - 1}
                className="btn-secondary py-2 text-xs disabled:opacity-30">Keyingi <ChevronRight size={14} /></button>
            </div>
          </div>
        ))}

        {/* Notes */}
        <div className="card p-5">
          <label className="label">Izoh (ixtiyoriy)</label>
          <textarea value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })}
            rows={3} className="input resize-none" placeholder="Qo'shimcha izoh yoki tavsiya..." />
        </div>

        {/* Result bar */}
        <div className="card p-5">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div className="flex items-center gap-6">
              <div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide mb-1">Jami ball</p>
                <p className="text-5xl font-black text-slate-900">{total.toFixed(1)}<span className="text-xl text-slate-300 font-normal"> /100</span></p>
              </div>
              <div className={`px-5 py-3 rounded-2xl ring-2 ${gradeStyle[grade]}`}>
                <p className="text-xs font-semibold opacity-60 mb-0.5">Baho</p>
                <p className="text-5xl font-black">{grade}</p>
              </div>
              {/* Section mini bars */}
              <div className="hidden lg:flex items-end gap-2 h-14">
                {SECTIONS.map((sec, i) => {
                  const sc = secScore(sec), mx = secMax(sec)
                  return (
                    <div key={i} title={`${sec.title}: ${sc}/${mx}`} className="flex flex-col items-center gap-1">
                      <div className="w-6 bg-slate-100 rounded-md overflow-hidden h-10 flex items-end">
                        <div className={`w-full ${COLORS[sec.color].bar} rounded-md transition-all`} style={{ height: `${(sc/mx)*100}%` }} />
                      </div>
                      <span className="text-[10px] text-slate-400">{sec.emoji}</span>
                    </div>
                  )
                })}
              </div>
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => navigate('/kpi')} className="btn-secondary"><X size={15} /> Bekor</button>
              <button type="submit" disabled={saving} className="btn-primary px-8">
                {saving ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                    </svg>
                    Saqlanmoqda...
                  </span>
                ) : <><Save size={15} /> Saqlash</>}
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
