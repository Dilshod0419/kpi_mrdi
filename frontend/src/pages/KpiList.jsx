import React, { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus, Filter, ChevronDown, ChevronUp, Trash2, X } from 'lucide-react'
import api from '../api'
import { GradeBadge } from './Dashboard'

const SECTION_COLORS = ['amber','orange','emerald','yellow','red','teal']
const BAR_COLORS = {
  amber:'bg-amber-500', orange:'bg-orange-500', emerald:'bg-emerald-500',
  yellow:'bg-yellow-500', red:'bg-red-500', teal:'bg-teal-500'
}
const SECTION_NAMES = ['Tizimlar','Raqamlashtirish','Foydalanuvchi','Innovatsiya','Xavfsizlik','Intizom']

export default function KpiList() {
  const [list, setList]         = useState([])
  const [employees, setEmployees] = useState([])
  const [periods, setPeriods]   = useState([])
  const [searchParams]          = useSearchParams()
  const [filter, setFilter]     = useState({ employee_id: searchParams.get('employee_id') || '', period: '' })
  const [expanded, setExpanded] = useState(null)
  const [loading, setLoading]   = useState(true)

  useEffect(() => {
    Promise.all([api.get('/employees'), api.get('/periods')]).then(([e, p]) => {
      setEmployees(e.data); setPeriods(p.data)
    })
    load(filter)
  }, [])

  function load(f) {
    setLoading(true)
    const params = {}
    if (f.employee_id) params.employee_id = f.employee_id
    if (f.period) params.period = f.period
    api.get('/kpi', { params }).then(r => setList(r.data)).finally(() => setLoading(false))
  }

  function handleFilter(key, val) {
    const f = { ...filter, [key]: val }; setFilter(f); load(f)
  }

  async function del(id) {
    if (!confirm('O\'chirishni tasdiqlaysizmi?')) return
    await api.delete(`/kpi/${id}`); load(filter)
  }

  function getSections(r) {
    return [
      { val: +r.uptime_score + +r.server_stability_score + +r.issue_resolution_score, max: 25 },
      { val: +r.digitization_ratio_score + +r.new_it_services_score + +r.paper_reduction_score, max: 20 },
      { val: +r.user_growth_score + +r.user_satisfaction_score + +r.request_speed_score, max: 15 },
      { val: +r.new_projects_score + +r.new_technologies_score + +r.initiatives_score, max: 15 },
      { val: +r.security_incidents_score + +r.data_protection_score + +r.backup_score, max: 15 },
      { val: +r.discipline_score + +r.training_score + +r.teamwork_score, max: 10 },
    ]
  }

  const hasFilter = filter.employee_id || filter.period

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="page-title">KPI Ro'yxat</h2>
          <p className="page-sub">{list.length} ta yozuv</p>
        </div>
        <Link to="/kpi/new" className="btn-primary"><Plus size={16} /> KPI Kiritish</Link>
      </div>

      {/* Filter */}
      <div className="card p-3 flex flex-wrap items-center gap-2">
        <Filter size={15} className="text-slate-400 ml-1" />
        <select value={filter.employee_id} onChange={e => handleFilter('employee_id', e.target.value)} className="input w-auto text-sm py-2">
          <option value="">Barcha xodimlar</option>
          {employees.map(e => <option key={e.id} value={e.id}>{e.full_name}</option>)}
        </select>
        <select value={filter.period} onChange={e => handleFilter('period', e.target.value)} className="input w-auto text-sm py-2">
          <option value="">Barcha davrlar</option>
          {periods.map(p => <option key={p} value={p}>{p}</option>)}
        </select>
        {hasFilter && (
          <button onClick={() => { setFilter({ employee_id: '', period: '' }); load({ employee_id: '', period: '' }) }}
            className="btn-secondary py-2 text-xs gap-1"><X size={13} /> Tozalash</button>
        )}
      </div>

      {/* List */}
      {loading ? (
        <div className="card p-16 text-center text-stone-400">
          <div className="w-8 h-8 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm">Yuklanmoqda...</p>
        </div>
      ) : list.length === 0 ? (
        <div className="card p-16 text-center text-slate-400">
          <p className="text-5xl mb-3">📋</p>
          <p className="font-semibold text-slate-600">Ma'lumot topilmadi</p>
          <p className="text-sm mt-1 mb-4">Filtrni o'zgartiring yoki yangi KPI kiriting</p>
          <Link to="/kpi/new" className="btn-primary inline-flex">KPI Kiritish</Link>
        </div>
      ) : (
        <div className="space-y-2">
          {list.map(r => {
            const secs = getSections(r)
            const isOpen = expanded === r.id
            return (
              <div key={r.id} className={`card overflow-hidden transition-all duration-200 ${isOpen ? 'ring-2 ring-amber-200' : ''}`}>
                {/* Row */}
                <div className="flex items-center gap-4 px-5 py-4 cursor-pointer hover:bg-slate-50/80 transition"
                  onClick={() => setExpanded(isOpen ? null : r.id)}>
                  {/* Avatar */}
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-sm">
                    {r.full_name?.[0]}
                  </div>
                  {/* Info */}
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-slate-800 text-sm">{r.full_name}</p>
                    <p className="text-xs text-slate-400 truncate">{r.position} · {r.period}</p>
                  </div>
                  {/* Mini bars */}
                  <div className="hidden md:flex items-end gap-1 h-7">
                    {secs.map((s, i) => (
                      <div key={i} title={`${SECTION_NAMES[i]}: ${s.val}/${s.max}`}
                        className="w-3.5 bg-slate-100 rounded-sm overflow-hidden h-full flex items-end">
                        <div className={`w-full ${BAR_COLORS[SECTION_COLORS[i]]} rounded-sm transition-all`}
                          style={{ height: `${(s.val / s.max) * 100}%` }} />
                      </div>
                    ))}
                  </div>
                  {/* Grade */}
                  <GradeBadge grade={r.grade} score={r.total_score} />
                  {/* Toggle */}
                  <div className="text-slate-300 shrink-0">
                    {isOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                  </div>
                </div>

                {/* Expanded */}
                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50/50 p-5">
                    <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 mb-4">
                      {secs.map((s, i) => {
                        const pct = (s.val / s.max) * 100
                        return (
                          <div key={i} className="bg-white rounded-2xl p-3 border border-slate-100">
                            <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-2">{SECTION_NAMES[i]}</p>
                            <div className="flex items-end justify-between mb-1.5">
                              <span className="text-xl font-black text-slate-800">{Number(s.val).toFixed(1)}</span>
                              <span className="text-xs text-slate-400">/{s.max}</span>
                            </div>
                            <div className="w-full bg-slate-100 rounded-full h-1.5">
                              <div className={`h-1.5 rounded-full ${BAR_COLORS[SECTION_COLORS[i]]}`}
                                style={{ width: `${pct}%` }} />
                            </div>
                            <p className="text-[10px] text-slate-400 mt-1">{pct.toFixed(0)}%</p>
                          </div>
                        )
                      })}
                    </div>
                    {r.notes && (
                      <div className="bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-sm text-amber-800 mb-3">
                        <span className="font-semibold">Izoh: </span>{r.notes}
                      </div>
                    )}
                    <button onClick={() => del(r.id)} className="btn-danger">
                      <Trash2 size={14} /> O'chirish
                    </button>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
