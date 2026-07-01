import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie, RadialBarChart, RadialBar } from 'recharts'
import { Users, CheckCircle2, Star, Trophy, TrendingUp, ArrowRight, Plus } from 'lucide-react'
import api from '../api'

const GRADE_COLOR  = { 'A+': '#10b981', 'A': '#f59e0b', 'B': '#f97316', 'C': '#ef4444' }
const GRADE_LABEL  = { 'A+': 'Mukammal', 'A': 'Yuqori', 'B': 'Qoniqarli', 'C': 'Past' }
const GRADE_RANGE  = { 'A+': '90–100', 'A': '75–89', 'B': '60–74', 'C': '<60' }

export default function Dashboard() {
  const [stats, setStats]   = useState({ total_employees: 0, evaluated: 0, avg_score: '0', grades: [] })
  const [periods, setPeriods] = useState([])
  const [period, setPeriod]   = useState('')
  const [recent, setRecent]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([api.get('/periods'), api.get('/stats'), api.get('/kpi')])
      .then(([p, s, k]) => {
        setPeriods(p.data)
        setStats(s.data)
        setRecent(k.data.slice(0, 8))
      }).finally(() => setLoading(false))
  }, [])

  function loadAll(p) {
    const params = p ? { period: p } : {}
    api.get('/stats', { params }).then(r => setStats(r.data))
    api.get('/kpi',   { params }).then(r => setRecent(r.data.slice(0, 8)))
  }

  const gradeData = (stats.grades || [])
    .map(g => ({ name: g.grade, value: Number(g.c), fill: GRADE_COLOR[g.grade] || '#94a3b8' }))
    .sort((a, b) => ['A+','A','B','C'].indexOf(a.name) - ['A+','A','B','C'].indexOf(b.name))

  const avgNum = parseFloat(stats.avg_score) || 0
  const avgPct = Math.round(avgNum)

  if (loading) return <Loader />

  return (
    <div className="space-y-6">
      {/* Top */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="page-title">Umumiy ko'rinish</h2>
          <p className="page-sub">Raqamli ta'lim texnologiyalari markazi KPI holati</p>
        </div>
        <div className="flex items-center gap-2">
          <select value={period} onChange={e => { setPeriod(e.target.value); loadAll(e.target.value) }} className="input w-auto text-sm">
            <option value="">Barcha davrlar</option>
            {periods.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <Link to="/kpi/new" className="btn-primary"><Plus size={16} /> KPI Kiritish</Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        <StatCard Icon={Users}        label="Jami xodimlar"  value={stats.total_employees} sub="Faol xodimlar"  gradient="from-amber-500 to-amber-600"    bg="bg-amber-50"   tc="text-amber-600" />
        <StatCard Icon={CheckCircle2} label="Baholangan"     value={stats.evaluated}       sub="Bu davrda"      gradient="from-emerald-500 to-emerald-600" bg="bg-emerald-50" tc="text-emerald-600" />
        <StatCard Icon={Star}         label="O'rtacha ball"  value={stats.avg_score}        sub="100 balldan"    gradient="from-orange-500 to-orange-600"   bg="bg-orange-50"  tc="text-orange-600" />
        <StatCard Icon={Trophy}       label="Mukammal (A+)"  value={gradeData.find(g=>g.name==='A+')?.value ?? 0} sub="90+ ball" gradient="from-yellow-500 to-amber-500" bg="bg-yellow-50" tc="text-yellow-600" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        {/* Bar chart */}
        <div className="card p-6 xl:col-span-2">
          <div className="section-header">
            <div>
              <h3 className="font-bold text-slate-800">Baho taqsimoti</h3>
              <p className="text-xs text-slate-400 mt-0.5">Xodimlar soni bo'yicha</p>
            </div>
            <TrendingUp size={18} className="text-slate-300" />
          </div>
          {gradeData.length > 0 ? (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={gradeData} barSize={56} barGap={8}>
                  <XAxis dataKey="name" axisLine={false} tickLine={false}
                    tick={{ fill: '#64748b', fontSize: 13, fontWeight: 700 }} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false}
                    tick={{ fill: '#cbd5e1', fontSize: 11 }} width={24} />
                  <Tooltip cursor={{ fill: '#f8fafc', radius: 8 }}
                    content={({ active, payload }) => active && payload?.length ? (
                      <div className="bg-white border border-slate-100 rounded-2xl px-4 py-3 shadow-xl text-sm">
                        <div className="flex items-center gap-2 mb-1">
                          <div className="w-3 h-3 rounded-full" style={{ background: payload[0].payload.fill }} />
                          <span className="font-bold text-slate-800">{payload[0].payload.name}</span>
                          <span className="text-slate-400">— {GRADE_LABEL[payload[0].payload.name]}</span>
                        </div>
                        <p className="text-slate-600 font-semibold">{payload[0].value} ta xodim</p>
                        <p className="text-slate-400 text-xs">{GRADE_RANGE[payload[0].payload.name]} ball</p>
                      </div>
                    ) : null}
                  />
                  <Bar dataKey="value" radius={[10, 10, 4, 4]}>
                    {gradeData.map((d, i) => <Cell key={i} fill={d.fill} />)}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
              <div className="flex flex-wrap gap-3 mt-4 pt-4 border-t border-slate-50">
                {Object.entries(GRADE_LABEL).map(([g, l]) => (
                  <div key={g} className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: GRADE_COLOR[g] }} />
                    <span className="text-xs font-semibold text-slate-600">{g}</span>
                    <span className="text-xs text-slate-400">{l} ({GRADE_RANGE[g]})</span>
                  </div>
                ))}
              </div>
            </>
          ) : <Empty icon="📊" text="Ma'lumot yo'q" />}
        </div>

        {/* Avg gauge + pie */}
        <div className="card p-6 flex flex-col">
          <div className="section-header">
            <div>
              <h3 className="font-bold text-slate-800">O'rtacha KPI</h3>
              <p className="text-xs text-slate-400 mt-0.5">Umumiy ko'rsatkich</p>
            </div>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="relative w-36 h-36">
              <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
                <circle cx="60" cy="60" r="50" fill="none" stroke="#f1f5f9" strokeWidth="12" />
                <circle cx="60" cy="60" r="50" fill="none"
                  stroke={avgNum >= 90 ? '#10b981' : avgNum >= 75 ? '#6366f1' : avgNum >= 60 ? '#f59e0b' : '#ef4444'}
                  strokeWidth="12" strokeLinecap="round"
                  strokeDasharray={`${(avgNum / 100) * 314} 314`}
                  className="transition-all duration-700"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-3xl font-black text-slate-800">{avgNum}</span>
                <span className="text-xs text-slate-400 font-medium">/ 100</span>
              </div>
            </div>
            <div className="mt-4 text-center">
              <GradeBadge grade={avgNum >= 90 ? 'A+' : avgNum >= 75 ? 'A' : avgNum >= 60 ? 'B' : 'C'} />
              <p className="text-xs text-slate-400 mt-2">O'rtacha baho darajasi</p>
            </div>
            {gradeData.length > 0 && (
              <div className="w-full mt-4 space-y-2">
                {gradeData.map(g => (
                  <div key={g.name} className="flex items-center gap-2">
                    <span className="text-xs font-bold w-6 text-slate-600">{g.name}</span>
                    <div className="flex-1 bg-slate-100 rounded-full h-1.5">
                      <div className="h-1.5 rounded-full transition-all duration-500"
                        style={{ width: `${stats.evaluated > 0 ? (g.value / stats.evaluated) * 100 : 0}%`, background: g.fill }} />
                    </div>
                    <span className="text-xs text-slate-400 w-6 text-right">{g.value}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Recent */}
      <div className="card p-6">
        <div className="section-header">
          <div>
            <h3 className="font-bold text-slate-800">So'nggi baholashlar</h3>
            <p className="text-xs text-slate-400 mt-0.5">{recent.length} ta yozuv</p>
          </div>
          <Link to="/kpi" className="btn-secondary text-xs py-2 px-3">
            Barchasi <ArrowRight size={13} />
          </Link>
        </div>
        {recent.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-3">
            {recent.map(r => (
              <div key={r.id} className="flex items-center gap-3 p-3.5 rounded-2xl bg-stone-50 hover:bg-amber-50/60 transition-all border border-transparent hover:border-amber-100">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-sm">
                  {r.full_name?.[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-sm text-stone-800 truncate">{r.full_name}</p>
                  <p className="text-xs text-stone-400 truncate">{r.period}</p>
                </div>
                <GradeBadge grade={r.grade} score={r.total_score} />
              </div>
            ))}
          </div>
        ) : <Empty icon="📋" text="Hali KPI kiritilmagan" />}
      </div>
    </div>
  )
}

function StatCard({ Icon, label, value, sub, gradient, bg, tc }) {
  return (
    <div className="card card-hover p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center shadow-sm shrink-0`}>
        <Icon size={22} className="text-white" />
      </div>
      <div>
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wide">{label}</p>
        <p className={`text-3xl font-black ${tc}`}>{value}</p>
        <p className="text-xs text-slate-400">{sub}</p>
      </div>
    </div>
  )
}

export function GradeBadge({ grade, score }) {
  const cls = { 'A+': 'badge-aplus', 'A': 'badge-a', 'B': 'badge-b', 'C': 'badge-c' }
  return (
    <div className="text-right shrink-0">
      <span className={cls[grade] || 'badge bg-stone-100 text-stone-500'}>{grade || '—'}</span>
      {score !== undefined && <p className="text-[10px] text-stone-400 mt-0.5 font-medium">{Number(score).toFixed(1)} ball</p>}
    </div>
  )
}

function Empty({ icon, text }) {
  return (
    <div className="flex flex-col items-center justify-center py-12 text-slate-400">
      <span className="text-4xl mb-2">{icon}</span>
      <p className="text-sm">{text}</p>
    </div>
  )
}

function Loader() {
  return (
    <div className="flex items-center justify-center h-64">
      <div className="text-center text-stone-400">
        <div className="w-10 h-10 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin mx-auto mb-3" />
        <p className="text-sm">Yuklanmoqda...</p>
      </div>
    </div>
  )
}
