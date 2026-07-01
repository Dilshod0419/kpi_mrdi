import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Pencil, Trash2, Phone, Mail, Calendar, Briefcase, BarChart2, X, KeyRound, Eye, EyeOff, UserCheck, UserX } from 'lucide-react'
import api from '../api'

const empty = { full_name: '', position: '', phone: '', email: '', hired_date: '', work_type: 'A', work_load: 1.0, is_active: 1 }

export default function Employees() {
  const [list, setList]           = useState([])
  const [modal, setModal]         = useState(false)
  const [form, setForm]           = useState(empty)
  const [editId, setEditId]       = useState(null)
  const [search, setSearch]       = useState('')
  const [kpiCounts, setKpiCounts] = useState({})
  const [loading, setLoading]     = useState(true)

  // Login modal
  const [loginModal, setLoginModal]   = useState(false)
  const [loginEmp, setLoginEmp]       = useState(null)
  const [loginForm, setLoginForm]     = useState({ username: '', password: '' })
  const [loginExisting, setLoginExisting] = useState(null)
  const [loginMsg, setLoginMsg]       = useState(null)
  const [loginLoading, setLoginLoading] = useState(false)
  const [showPass, setShowPass]       = useState(false)

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    try {
      const [{ data: emps }, { data: kpis }] = await Promise.all([api.get('/employees'), api.get('/kpi')])
      setList(emps)
      const counts = {}
      kpis.forEach(r => { counts[r.employee_id] = (counts[r.employee_id] || 0) + 1 })
      setKpiCounts(counts)
    } finally { setLoading(false) }
  }

  function openAdd()   { setForm(empty); setEditId(null); setModal(true) }
  function openEdit(e) { setForm({ ...e }); setEditId(e.id); setModal(true) }

  async function save() {
    if (!form.full_name || !form.position) return alert('Ism va lavozim majburiy')
    editId ? await api.put(`/employees/${editId}`, form) : await api.post('/employees', form)
    setModal(false); load()
  }

  async function del(id) {
    if (!confirm("Xodimni o'chirishni tasdiqlaysizmi?")) return
    await api.delete(`/employees/${id}`); load()
  }

  async function openLoginModal(emp) {
    setLoginEmp(emp)
    setLoginForm({ username: emp.full_name.split(' ')[0].toLowerCase(), password: '' })
    setLoginMsg(null)
    setShowPass(false)
    setLoginLoading(true)
    setLoginModal(true)
    try {
      const { data } = await api.get(`/employees/${emp.id}/user`)
      setLoginExisting(data)
      if (data) setLoginForm({ username: data.username, password: '' })
    } catch { setLoginExisting(null) }
    finally { setLoginLoading(false) }
  }

  async function saveLogin() {
    if (!loginForm.username || !loginForm.password)
      return setLoginMsg({ type: 'error', text: 'Login va parol majburiy' })
    if (loginForm.password.length < 4)
      return setLoginMsg({ type: 'error', text: 'Parol kamida 4 ta belgi' })
    setLoginLoading(true); setLoginMsg(null)
    try {
      const { data } = await api.post(`/employees/${loginEmp.id}/create-user`, loginForm)
      setLoginMsg({ type: 'success', text: data.message })
      setLoginExisting({ username: loginForm.username })
    } catch (err) {
      setLoginMsg({ type: 'error', text: err.response?.data?.message || 'Xatolik' })
    } finally { setLoginLoading(false) }
  }

  async function deleteLogin() {
    if (!confirm("Xodim loginini o'chirishni tasdiqlaysizmi?")) return
    setLoginLoading(true)
    try {
      await api.delete(`/employees/${loginEmp.id}/user`)
      setLoginExisting(null)
      setLoginForm({ username: loginEmp.full_name.split(' ')[0].toLowerCase(), password: '' })
      setLoginMsg({ type: 'success', text: "Login o'chirildi" })
    } catch (err) {
      setLoginMsg({ type: 'error', text: err.response?.data?.message || 'Xatolik' })
    } finally { setLoginLoading(false) }
  }

  const filtered = list.filter(e =>
    e.full_name.toLowerCase().includes(search.toLowerCase()) ||
    e.position.toLowerCase().includes(search.toLowerCase())
  )
  const active = list.filter(e => e.is_active).length

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="page-title">Xodimlar</h2>
          <p className="page-sub">{active} ta faol · {list.length} ta jami</p>
        </div>
        <button onClick={openAdd} className="btn-primary"><Plus size={16} /> Xodim qo'shish</button>
      </div>

      {/* Search */}
      <div className="card p-3 flex items-center gap-3">
        <Search size={16} className="text-stone-400 shrink-0 ml-1" />
        <input type="text" placeholder="Ism yoki lavozim bo'yicha qidirish..." value={search}
          onChange={e => setSearch(e.target.value)}
          className="flex-1 bg-transparent text-sm outline-none placeholder:text-stone-400" />
        {search && <button onClick={() => setSearch('')} className="text-stone-400 hover:text-stone-600"><X size={15} /></button>}
      </div>

      {/* Grid */}
      {loading ? (
        <div className="card p-16 text-center text-stone-400">
          <div className="w-8 h-8 border-4 border-amber-200 border-t-amber-500 rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm">Yuklanmoqda...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(e => (
            <div key={e.id} className="card card-hover p-5 group">
              <div className="flex items-start gap-3 mb-4">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white font-black text-lg shrink-0 shadow-sm">
                  {e.full_name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-bold text-stone-800 truncate">{e.full_name}</p>
                    <span className={`badge text-[10px] ${e.is_active ? 'bg-emerald-100 text-emerald-700' : 'bg-stone-100 text-stone-500'}`}>
                      {e.is_active ? 'Faol' : 'Nofaol'}
                    </span>
                  </div>
                  <p className="text-sm text-stone-500 truncate mt-0.5">{e.position}</p>
                </div>
              </div>

              <div className="space-y-1.5 text-xs text-stone-500 mb-4">
                {e.phone && <div className="flex items-center gap-2"><Phone size={12} className="text-stone-300 shrink-0" />{e.phone}</div>}
                {e.email && <div className="flex items-center gap-2"><Mail size={12} className="text-stone-300 shrink-0" /><span className="truncate">{e.email}</span></div>}
                {e.hired_date && <div className="flex items-center gap-2"><Calendar size={12} className="text-stone-300 shrink-0" />{e.hired_date}</div>}
                <div className="flex items-center gap-2">
                  <Briefcase size={12} className="text-stone-300 shrink-0" />
                  Ish shakli: <span className="font-semibold text-stone-700">{e.work_type || 'A'}</span>
                  · Hajmi: <span className="font-semibold text-stone-700">{e.work_load || 1.0}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-stone-50">
                <Link to={`/kpi?employee_id=${e.id}`}
                  className="flex items-center gap-1.5 text-xs text-amber-600 hover:text-amber-800 font-semibold transition">
                  <BarChart2 size={13} /> {kpiCounts[e.id] || 0} ta KPI
                </Link>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  {/* Login yaratish */}
                  <button onClick={() => openLoginModal(e)} title="Login boshqarish"
                    className="w-8 h-8 rounded-xl bg-stone-100 hover:bg-amber-100 hover:text-amber-600 flex items-center justify-center text-stone-500 transition">
                    <KeyRound size={13} />
                  </button>
                  <button onClick={() => openEdit(e)}
                    className="w-8 h-8 rounded-xl bg-stone-100 hover:bg-amber-100 hover:text-amber-600 flex items-center justify-center text-stone-500 transition">
                    <Pencil size={13} />
                  </button>
                  <button onClick={() => del(e.id)}
                    className="w-8 h-8 rounded-xl bg-stone-100 hover:bg-red-100 hover:text-red-600 flex items-center justify-center text-stone-500 transition">
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filtered.length === 0 && (
            <div className="col-span-3 card p-16 text-center text-stone-400">
              <p className="text-4xl mb-3">👥</p>
              <p className="font-medium">Xodim topilmadi</p>
              <p className="text-sm mt-1">Qidiruv so'zini o'zgartiring yoki yangi xodim qo'shing</p>
            </div>
          )}
        </div>
      )}

      {/* Xodim qo'shish/tahrirlash modali */}
      {modal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card p-6 w-full max-w-lg shadow-2xl shadow-stone-900/20 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h3 className="font-bold text-lg text-stone-900">{editId ? 'Xodimni tahrirlash' : "Yangi xodim qo'shish"}</h3>
                <p className="text-xs text-stone-400 mt-0.5">Barcha * belgilangan maydonlar majburiy</p>
              </div>
              <button onClick={() => setModal(false)} className="w-8 h-8 rounded-xl bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-500 transition">
                <X size={15} />
              </button>
            </div>
            <div className="space-y-4">
              <Field label="F.I.O *" value={form.full_name} onChange={v => setForm({ ...form, full_name: v })} placeholder="Abdullayev Abdulla Abdullayevich" />
              <Field label="Lavozim *" value={form.position} onChange={v => setForm({ ...form, position: v })} placeholder="Tizim administratori" />
              <div className="grid grid-cols-2 gap-3">
                <Field label="Telefon" value={form.phone} onChange={v => setForm({ ...form, phone: v })} placeholder="+998 90 000 00 00" />
                <Field label="Email" value={form.email} onChange={v => setForm({ ...form, email: v })} type="email" placeholder="email@mrdi.uz" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <Field label="Ishga kirgan sana" value={form.hired_date} onChange={v => setForm({ ...form, hired_date: v })} type="date" />
                <div>
                  <label className="label">Ish shakli</label>
                  <select value={form.work_type || 'A'} onChange={e => setForm({ ...form, work_type: e.target.value })} className="input">
                    <option value="A">A — Asosiy</option>
                    <option value="B">B — Qo'shimcha</option>
                  </select>
                </div>
                <div>
                  <label className="label">Ish hajmi</label>
                  <select value={form.work_load || 1.0} onChange={e => setForm({ ...form, work_load: parseFloat(e.target.value) })} className="input">
                    <option value={1.0}>1.0 — To'liq</option>
                    <option value={0.5}>0.5 — Yarim</option>
                    <option value={0.25}>0.25 — Chorak</option>
                  </select>
                </div>
              </div>
              {editId && (
                <div>
                  <label className="label">Holat</label>
                  <select value={form.is_active} onChange={e => setForm({ ...form, is_active: Number(e.target.value) })} className="input">
                    <option value={1}>✅ Faol</option>
                    <option value={0}>❌ Nofaol</option>
                  </select>
                </div>
              )}
            </div>
            <div className="flex gap-3 mt-6">
              <button onClick={save} className="btn-primary flex-1 justify-center">Saqlash</button>
              <button onClick={() => setModal(false)} className="btn-secondary flex-1 justify-center">Bekor qilish</button>
            </div>
          </div>
        </div>
      )}

      {/* Login yaratish modali */}
      {loginModal && loginEmp && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="card p-6 w-full max-w-md shadow-2xl shadow-stone-900/20 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between mb-5">
              <div>
                <h3 className="font-bold text-lg text-stone-900">Login boshqarish</h3>
                <p className="text-xs text-stone-400 mt-0.5 truncate max-w-[260px]">{loginEmp.full_name}</p>
              </div>
              <button onClick={() => setLoginModal(false)} className="w-8 h-8 rounded-xl bg-stone-100 hover:bg-stone-200 flex items-center justify-center text-stone-500 transition">
                <X size={15} />
              </button>
            </div>

            {/* Mavjud login holati */}
            {loginExisting ? (
              <div className="flex items-center gap-3 bg-emerald-50 border border-emerald-200 rounded-xl px-4 py-3 mb-4">
                <UserCheck size={18} className="text-emerald-600 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-emerald-700">Login mavjud</p>
                  <p className="text-xs text-emerald-600">@{loginExisting.username}</p>
                </div>
                <button onClick={deleteLogin} className="text-xs text-red-500 hover:text-red-700 font-semibold flex items-center gap-1 transition">
                  <UserX size={13} /> O'chirish
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-3 bg-stone-50 border border-stone-200 rounded-xl px-4 py-3 mb-4">
                <UserX size={18} className="text-stone-400 shrink-0" />
                <p className="text-sm text-stone-500">Hali login yaratilmagan</p>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="label">Login (username)</label>
                <input type="text" value={loginForm.username}
                  onChange={e => setLoginForm({ ...loginForm, username: e.target.value })}
                  className="input" placeholder="username" />
              </div>
              <div>
                <label className="label">{loginExisting ? 'Yangi parol' : 'Parol'}</label>
                <div className="relative">
                  <input type={showPass ? 'text' : 'password'} value={loginForm.password}
                    onChange={e => setLoginForm({ ...loginForm, password: e.target.value })}
                    className="input pr-10" placeholder="Kamida 4 ta belgi" />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600">
                    {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>
            </div>

            {loginMsg && (
              <div className={`mt-3 px-4 py-3 rounded-xl text-sm flex items-center gap-2 ${
                loginMsg.type === 'success'
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-red-50 text-red-600 border border-red-200'
              }`}>
                <span>{loginMsg.type === 'success' ? '✅' : '⚠️'}</span> {loginMsg.text}
              </div>
            )}

            <div className="flex gap-3 mt-5">
              <button onClick={saveLogin} disabled={loginLoading} className="btn-primary flex-1 justify-center">
                {loginLoading ? 'Saqlanmoqda...' : loginExisting ? 'Yangilash' : 'Yaratish'}
              </button>
              <button onClick={() => setLoginModal(false)} className="btn-secondary flex-1 justify-center">Yopish</button>
            </div>

            {/* Ko'rsatma */}
            <div className="mt-4 bg-amber-50 border border-amber-100 rounded-xl px-4 py-3 text-xs text-amber-700">
              <p className="font-semibold mb-1">📋 Xodimga bering:</p>
              <p>Login: <span className="font-mono font-bold">{loginForm.username || '—'}</span></p>
              <p>Parol: <span className="font-mono font-bold">{loginForm.password || '—'}</span></p>
              <p className="mt-1 text-amber-600">Xodim tizimga kirib o'z parolini o'zgartira oladi</p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function Field({ label, value, onChange, type = 'text', placeholder }) {
  return (
    <div>
      <label className="label">{label}</label>
      <input type={type} value={value || ''} onChange={e => onChange(e.target.value)} className="input" placeholder={placeholder} />
    </div>
  )
}
