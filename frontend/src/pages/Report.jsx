import React, { useEffect, useState } from 'react'
import * as XLSX from 'xlsx'
import { saveAs } from 'file-saver'
import api from '../api'

export default function Report() {
  const [list, setList] = useState([])
  const [periods, setPeriods] = useState([])
  const [period, setPeriod] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api.get('/periods').then(r => {
      setPeriods(r.data)
      const p = r.data[0] || ''
      setPeriod(p)
      load(p)
    }).catch(() => { load('') })
  }, [])

  function load(p) {
    setLoading(true)
    api.get('/kpi', { params: p ? { period: p } : {} })
      .then(r => setList(r.data))
      .catch(console.error)
      .finally(() => setLoading(false))
  }

  function handlePeriod(p) { setPeriod(p); load(p) }

  function exportExcel() {
    const data = list.map((r, i) => ({
      '№': i + 1,
      'F.I.O': r.full_name,
      'Lavozim': r.position,
      'Davr': r.period,
      'Tizimlar /25': +(+r.uptime_score + +r.server_stability_score + +r.issue_resolution_score).toFixed(1),
      'Raqamlashtirish /20': +(+r.digitization_ratio_score + +r.new_it_services_score + +r.paper_reduction_score).toFixed(1),
      'Foydalanuvchi /15': +(+r.user_growth_score + +r.user_satisfaction_score + +r.request_speed_score).toFixed(1),
      'Innovatsiya /15': +(+r.new_projects_score + +r.new_technologies_score + +r.initiatives_score).toFixed(1),
      'Xavfsizlik /15': +(+r.security_incidents_score + +r.data_protection_score + +r.backup_score).toFixed(1),
      'Intizom /10': +(+r.discipline_score + +r.training_score + +r.teamwork_score).toFixed(1),
      'Jami ball': Number(r.total_score).toFixed(1),
      'Baho': r.grade,
      'Tavsif': gradeDesc(r.grade),
    }))
    const ws = XLSX.utils.json_to_sheet(data)
    ws['!cols'] = [4,28,22,10,14,16,14,12,12,10,10,6,16].map(w => ({ wch: w }))
    const wb = XLSX.utils.book_new()
    XLSX.utils.book_append_sheet(wb, ws, 'KPI Hisobot')
    const buf = XLSX.write(wb, { bookType: 'xlsx', type: 'array' })
    saveAs(new Blob([buf], { type: 'application/octet-stream' }), `KPI_${period || 'barchasi'}.xlsx`)
  }

  const avg = list.length ? (list.reduce((s, r) => s + +r.total_score, 0) / list.length).toFixed(1) : '0'
  const gradeGroups = { 'A+': [], 'A': [], 'B': [], 'C': [] }
  list.forEach(r => { if (gradeGroups[r.grade]) gradeGroups[r.grade].push(r) })

  return (
    <div className="space-y-5">
      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3 no-print">
        <div>
          <h2 className="text-2xl font-bold text-slate-800">Hisobot</h2>
          <p className="text-slate-500 text-sm">{list.length} ta xodim baholangan · O'rtacha: {avg} ball</p>
        </div>
        <div className="flex gap-2 flex-wrap">
          <select value={period} onChange={e => handlePeriod(e.target.value)} className="input w-auto">
            <option value="">Barcha davrlar</option>
            {periods.map(p => <option key={p} value={p}>{p}</option>)}
          </select>
          <button onClick={exportExcel} disabled={list.length === 0} className="btn-secondary">📥 Excel</button>
          <button onClick={() => window.print()} className="btn-secondary">🖨️ Chop etish</button>
        </div>
      </div>

      {/* Print header */}
      <div className="hidden print:block text-center mb-6 border-b pb-4">
        <h1 className="text-xl font-bold uppercase">Kamoliddin Behzod nomidagi Milliy rassomlik va dizayn instituti</h1>
        <h2 className="text-base font-semibold mt-1">Raqamli ta'lim texnologiyalari markazi — KPI Hisoboti</h2>
        <p className="text-sm text-gray-600 mt-1">Davr: {period || 'Barcha davrlar'} · Sana: {new Date().toLocaleDateString('uz-UZ')}</p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Baholangan',     val: list.length,              icon: '✅', cls: 'bg-amber-50   text-amber-700   border-amber-100' },
          { label: "O'rtacha ball",  val: avg,                      icon: '⭐', cls: 'bg-orange-50  text-orange-700  border-orange-100' },
          { label: 'Mukammal (A+)', val: gradeGroups['A+'].length,  icon: '🏆', cls: 'bg-emerald-50 text-emerald-700 border-emerald-100' },
          { label: 'Past natija (C)',val: gradeGroups['C'].length,  icon: '⚠️', cls: 'bg-red-50     text-red-700     border-red-100' },
        ].map(s => (
          <div key={s.label} className={`rounded-2xl border p-4 ${s.cls}`}>
            <div className="flex items-center gap-2 mb-1"><span>{s.icon}</span><p className="text-xs font-medium opacity-70">{s.label}</p></div>
            <p className="text-3xl font-bold">{s.val}</p>
          </div>
        ))}
      </div>

      {/* Grade groups */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 no-print">
        {Object.entries(gradeGroups).map(([grade, items]) => (
          <div key={grade} className="card p-4">
            <div className="flex items-center justify-between mb-3">
              <GradeTag grade={grade} />
              <span className="text-2xl font-bold text-slate-700">{items.length}</span>
            </div>
            <p className="text-xs text-slate-500 mb-2">{gradeDesc(grade)}</p>
            <div className="space-y-1">
              {items.slice(0, 3).map(r => (
                <p key={r.id} className="text-xs text-slate-600 truncate">• {r.full_name}</p>
              ))}
              {items.length > 3 && <p className="text-xs text-slate-400">+{items.length - 3} ta boshqa</p>}
              {items.length === 0 && <p className="text-xs text-slate-300 italic">Yo'q</p>}
            </div>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-400">
            <p className="text-4xl mb-3 animate-pulse">📄</p>
            <p>Yuklanmoqda...</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  {['#','F.I.O','Lavozim','Davr','Tizimlar\n/25','Raqam.\n/20','Foydalanuvchi\n/15','Innovatsiya\n/15','Xavfsizlik\n/15','Intizom\n/10','Jami','Baho'].map(h => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase whitespace-pre-line">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {list.map((r, i) => {
                  const secs = [
                    +r.uptime_score + +r.server_stability_score + +r.issue_resolution_score,
                    +r.digitization_ratio_score + +r.new_it_services_score + +r.paper_reduction_score,
                    +r.user_growth_score + +r.user_satisfaction_score + +r.request_speed_score,
                    +r.new_projects_score + +r.new_technologies_score + +r.initiatives_score,
                    +r.security_incidents_score + +r.data_protection_score + +r.backup_score,
                    +r.discipline_score + +r.training_score + +r.teamwork_score,
                  ]
                  const maxes = [25, 20, 15, 15, 15, 10]
                  return (
                    <tr key={r.id} className="hover:bg-amber-50/30 transition-colors">
                      <td className="px-4 py-3 text-slate-400 text-xs">{i + 1}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{r.full_name}</td>
                      <td className="px-4 py-3 text-slate-500 text-xs">{r.position}</td>
                      <td className="px-4 py-3 text-slate-500 text-xs">{r.period}</td>
                      {secs.map((v, idx) => (
                        <td key={idx} className="px-4 py-3 text-center">
                          <span className={`font-semibold text-sm ${v/maxes[idx] >= 0.8 ? 'text-emerald-600' : v/maxes[idx] >= 0.5 ? 'text-amber-600' : 'text-red-500'}`}>
                            {Number(v).toFixed(1)}
                          </span>
                        </td>
                      ))}
                      <td className="px-4 py-3 text-center font-bold text-slate-800">{Number(r.total_score).toFixed(1)}</td>
                      <td className="px-4 py-3 text-center"><GradeTag grade={r.grade} /></td>
                    </tr>
                  )
                })}
                {list.length === 0 && (
                  <tr><td colSpan={12} className="text-center py-12 text-slate-400">Ma'lumot topilmadi</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

function GradeTag({ grade }) {
  const cls = { 'A+': 'badge-aplus', 'A': 'badge-a', 'B': 'badge-b', 'C': 'badge-c' }
  return <span className={cls[grade] || 'bg-slate-100 text-slate-600 px-3 py-1 rounded-full text-xs font-bold'}>{grade}</span>
}

function gradeDesc(grade) {
  return { 'A+': 'Mukammal natija', 'A': 'Yuqori natija', 'B': 'Qoniqarli natija', 'C': 'Past natija' }[grade] || ''
}
