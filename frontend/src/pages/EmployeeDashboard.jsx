import React, { useEffect, useState } from 'react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts'
import { Star, Trophy, TrendingUp, ChevronDown, ChevronUp } from 'lucide-react'
import api from '../api'

const GRADE_COLOR = { 'A+': '#10b981', 'A': '#f59e0b', 'B': '#f97316', 'C': '#ef4444' }
const GRADE_LABEL = { 'A+': 'Mukammal', 'A': 'Yuqori', 'B': 'Qoniqarli', 'C': 'Past' }
const SECTION_NAMES = ['Tizimlar', 'Raqamlashtirish', 'Foydalanuvchi', 'Innovatsiya', 'Xavfsizlik', 'Intizom']
const SECTION_COLORS = ['#f59e0b', '#f97316', '#10b981', '#eab308', '#ef4444', '#14b8a6']
const SECTION_MAX = [25, 20, 15, 15, 15, 10]

function getSections(r) {
  return [
    +r.uptime_score + +r.server_stability_score + +r.issue_resolution_score,
    +r.digitization_ratio_score + +r.new_it_services_score + +r.paper_reduction_score,
    +r.user_growth_score + +r.user_satisfaction_score + +r.request_speed_score,
    +r.new_projects_score + +r.new_technologies_score + +r.initiatives_score,
    +r.security_incidents_score + +r.data_protection_score + +r.backup_score,
    +r.discipline_score + +r.training_score + +r.teamwork_score,
  ]
}

export default function EmployeeDashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const [kpiList, setKpiList] = useState([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState(null)

  useEffect(() => {
    api.get('/kpi').then(r => setKpiList(r.data)).finally(() => setLoading(false))
  }, [])

  const latest = kpiList[0]
  const avgScore = kpiList.length
    ? (kpiList.reduce((s, r) => s + +r.total_score, 0) / kpiList.length).toFixed(1)
    : '0'

  const gradeStyle = {
    'A+': 'text-emerald-600 bg-emerald-50 ring-2 ring-emerald-200',
    'A':  'text-amber-600 bg-amber-50 ring-2 ring-amber-200',
    'B':  'text-orange-600 bg-orange-50 ring-2 ring-orange-200',
    'C':  'text-red-600 bg-red-50 ring-2 ring-red-200',
  }

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="w-10 h-10 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin" />
    </div>
  )

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Xush kelibsiz */}
      <div className="card p-6 bg-gradient-to-r from-stone-900 to-stone-800 border-0">
        <div className="flex items-center gap-4">
          <div className="w-14 h-14 rounded-2xl bg-amber-500 flex items-center justify-center text-white font-black text-2xl shrink-0">
            {user.full_name?.[0] || 'X'}
          </div>
          <div>
            <p className="text-amber-400 text-xs font-semibold uppercase tracking-wide">Xush kelibsiz</p>
            <h2 className="text-white font-black text-xl">{user.full_name}</h2>
            <p className="text-stone-400 text-sm mt-0.5">O'z KPI natijalaringizni kuzating</p>
          </div>
        </div>
      </div>

      {/* Stat kartochkalar */}
      <div className="grid grid-cols-3 gap-4">
        <div className="card p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-amber-100 flex items-center justify-center shrink-0">
            <Star size={20} className="text-amber-600" />
          </div>
          <div>
            <p className="text-xs text-stone-400 font-semibold uppercase">O'rtacha ball</p>
            <p className="text-2xl font-black text-amber-600">{avgScore}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-emerald-100 flex items-center justify-center shrink-0">
            <TrendingUp size={20} className="text-emerald-600" />
          </div>
          <div>
            <p className="text-xs text-stone-400 font-semibold uppercase">Baholashlar</p>
            <p className="text-2xl font-black text-emerald-600">{kpiList.length}</p>
          </div>
        </div>
        <div className="card p-5 flex items-center gap-3">
          <div className="w-11 h-11 rounded-xl bg-yellow-100 flex items-center justify-center shrink-0">
            <Trophy size={20} className="text-yellow-600" />
          </div>
          <div>
            <p className="text-xs text-stone-400 font-semibold uppercase">So'nggi baho</p>
            <p className="text-2xl font-black text-yellow-600">{latest?.grade || '—'}</p>
          </div>
        </div>
      </div>

      {/* So'nggi KPI — batafsil */}
      {latest && (
        <div className="card p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h3 className="font-bold text-stone-800">So'nggi baholash</h3>
              <p className="text-xs text-stone-400 mt-0.5">{latest.period} · {latest.position}</p>
            </div>
            <div className={`px-4 py-2 rounded-2xl ${gradeStyle[latest.grade]}`}>
              <p className="text-xs font-semibold opacity-60">Baho</p>
              <p className="text-3xl font-black leading-none">{latest.grade}</p>
              <p className="text-xs font-semibold mt-0.5">{Number(latest.total_score).toFixed(1)} ball</p>
            </div>
          </div>

          {/* Section bars */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mb-5">
            {getSections(latest).map((val, i) => {
              const pct = (val / SECTION_MAX[i]) * 100
              return (
                <div key={i} className="bg-stone-50 rounded-2xl p-3 border border-stone-100">
                  <p className="text-[10px] font-semibold text-stone-400 uppercase tracking-wide mb-2">{SECTION_NAMES[i]}</p>
                  <div className="flex items-end justify-between mb-1.5">
                    <span className="text-xl font-black text-stone-800">{Number(val).toFixed(1)}</span>
                    <span className="text-xs text-stone-400">/{SECTION_MAX[i]}</span>
                  </div>
                  <div className="w-full bg-stone-200 rounded-full h-1.5">
                    <div className="h-1.5 rounded-full transition-all" style={{ width: `${pct}%`, background: SECTION_COLORS[i] }} />
                  </div>
                  <p className="text-[10px] text-stone-400 mt-1">{pct.toFixed(0)}%</p>
                </div>
              )
            })}
          </div>

          {/* Bar chart */}
          <ResponsiveContainer width="100%" height={140}>
            <BarChart data={getSections(latest).map((v, i) => ({ name: SECTION_NAMES[i], val: v, max: SECTION_MAX[i] }))} barSize={32}>
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#78716c', fontSize: 10 }} />
              <YAxis hide domain={[0, 25]} />
              <Tooltip
                content={({ active, payload }) => active && payload?.length ? (
                  <div className="bg-white border border-stone-100 rounded-xl px-3 py-2 shadow-lg text-xs">
                    <p className="font-bold text-stone-800">{payload[0].payload.name}</p>
                    <p className="text-stone-500">{payload[0].value} / {payload[0].payload.max} ball</p>
                  </div>
                ) : null}
              />
              <Bar dataKey="val" radius={[6, 6, 2, 2]}>
                {getSections(latest).map((_, i) => <Cell key={i} fill={SECTION_COLORS[i]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>

          {latest.notes && (
            <div className="mt-4 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-sm text-amber-800">
              <span className="font-semibold">Izoh: </span>{latest.notes}
            </div>
          )}
        </div>
      )}

      {/* Barcha KPI tarixi */}
      {kpiList.length > 1 && (
        <div className="card p-6">
          <h3 className="font-bold text-stone-800 mb-4">KPI tarixi</h3>
          <div className="space-y-2">
            {kpiList.map(r => {
              const isOpen = expanded === r.id
              const secs = getSections(r)
              return (
                <div key={r.id} className={`border rounded-2xl overflow-hidden transition-all ${isOpen ? 'border-amber-200' : 'border-stone-100'}`}>
                  <div className="flex items-center gap-4 px-4 py-3 cursor-pointer hover:bg-stone-50 transition"
                    onClick={() => setExpanded(isOpen ? null : r.id)}>
                    <div className="flex-1">
                      <p className="font-semibold text-stone-800 text-sm">{r.period}</p>
                      <p className="text-xs text-stone-400">{r.position}</p>
                    </div>
                    <div className="flex items-end gap-1 h-6">
                      {secs.map((v, i) => (
                        <div key={i} className="w-3 bg-stone-100 rounded-sm overflow-hidden h-full flex items-end">
                          <div className="w-full rounded-sm" style={{ height: `${(v/SECTION_MAX[i])*100}%`, background: SECTION_COLORS[i] }} />
                        </div>
                      ))}
                    </div>
                    <div className="text-right">
                      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-bold ${
                        r.grade === 'A+' ? 'bg-emerald-100 text-emerald-700' :
                        r.grade === 'A'  ? 'bg-amber-100 text-amber-700' :
                        r.grade === 'B'  ? 'bg-orange-100 text-orange-700' :
                                           'bg-red-100 text-red-700'
                      }`}>{r.grade}</span>
                      <p className="text-[10px] text-stone-400 mt-0.5">{Number(r.total_score).toFixed(1)} ball</p>
                    </div>
                    <div className="text-stone-300">{isOpen ? <ChevronUp size={15}/> : <ChevronDown size={15}/>}</div>
                  </div>
                  {isOpen && (
                    <div className="border-t border-stone-100 bg-stone-50/50 px-4 py-3">
                      <div className="grid grid-cols-3 md:grid-cols-6 gap-2">
                        {secs.map((v, i) => (
                          <div key={i} className="text-center">
                            <p className="text-[10px] text-stone-400">{SECTION_NAMES[i]}</p>
                            <p className="font-bold text-stone-700 text-sm">{Number(v).toFixed(1)}<span className="text-stone-400 text-[10px]">/{SECTION_MAX[i]}</span></p>
                          </div>
                        ))}
                      </div>
                      {r.notes && <p className="text-xs text-amber-700 mt-2 bg-amber-50 rounded-lg px-3 py-2"><span className="font-semibold">Izoh:</span> {r.notes}</p>}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      )}

      {kpiList.length === 0 && (
        <div className="card p-16 text-center text-stone-400">
          <p className="text-5xl mb-3">📋</p>
          <p className="font-semibold text-stone-600">Hali KPI kiritilmagan</p>
          <p className="text-sm mt-1">Administrator tomonidan baholanganingizdan so'ng natijalar ko'rinadi</p>
        </div>
      )}
    </div>
  )
}
