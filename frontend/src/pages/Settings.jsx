import React, { useState } from 'react'
import api from '../api'

export default function Settings() {
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const [form, setForm] = useState({ old_password: '', new_password: '', confirm: '' })
  const [msg, setMsg] = useState(null)
  const [loading, setLoading] = useState(false)

  async function changePassword(e) {
    e.preventDefault()
    if (form.new_password !== form.confirm)
      return setMsg({ type: 'error', text: 'Yangi parollar mos kelmaydi' })
    if (form.new_password.length < 6)
      return setMsg({ type: 'error', text: 'Parol kamida 6 ta belgidan iborat bo\'lishi kerak' })
    setLoading(true); setMsg(null)
    try {
      await api.post('/change-password', { old_password: form.old_password, new_password: form.new_password })
      setMsg({ type: 'success', text: 'Parol muvaffaqiyatli o\'zgartirildi' })
      setForm({ old_password: '', new_password: '', confirm: '' })
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Xatolik yuz berdi' })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-2xl space-y-6">
      {/* Profil */}
      <div className="card p-6">
        <h3 className="font-bold text-lg text-slate-800 mb-5">Profil ma'lumotlari</h3>
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-amber-500 flex items-center justify-center text-white font-bold text-2xl">
            {user.full_name?.[0] || 'A'}
          </div>
          <div>
            <p className="font-bold text-stone-800 text-lg">{user.full_name}</p>
            <p className="text-stone-500 text-sm">@{user.username}</p>
            <span className="text-xs bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-medium mt-1 inline-block">
              {user.role === 'admin' ? 'Administrator' : user.role}
            </span>
          </div>
        </div>
      </div>

      {/* Parol o'zgartirish */}
      <div className="card p-6">
        <h3 className="font-bold text-lg text-slate-800 mb-5">🔐 Parolni o'zgartirish</h3>
        <form onSubmit={changePassword} className="space-y-4">
          <PassField label="Joriy parol" value={form.old_password} onChange={v => setForm({ ...form, old_password: v })} />
          <PassField label="Yangi parol" value={form.new_password} onChange={v => setForm({ ...form, new_password: v })} />
          <PassField label="Yangi parolni tasdiqlang" value={form.confirm} onChange={v => setForm({ ...form, confirm: v })} />

          {msg && (
            <div className={`px-4 py-3 rounded-xl text-sm flex items-center gap-2 ${msg.type === 'success' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-600 border border-red-200'}`}>
              <span>{msg.type === 'success' ? '✅' : '⚠️'}</span> {msg.text}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Saqlanmoqda...' : 'Parolni o\'zgartirish'}
          </button>
        </form>
      </div>

      {/* Tizim haqida */}
      <div className="card p-6">
        <h3 className="font-bold text-lg text-slate-800 mb-4">ℹ️ Tizim haqida</h3>
        <div className="space-y-2 text-sm text-slate-600">
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-slate-500">Tizim nomi</span>
            <span className="font-medium">KPI Baholash Tizimi</span>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-slate-500">Muassasa</span>
            <span className="font-medium">Kamoliddin Behzod nomidagi MRDI</span>
          </div>
          <div className="flex justify-between py-2 border-b border-slate-100">
            <span className="text-slate-500">Markaz</span>
            <span className="font-medium">Raqamli ta'lim texnologiyalari markazi</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-slate-500">Versiya</span>
            <span className="font-medium">1.0.0</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function PassField({ label, value, onChange }) {
  const [show, setShow] = useState(false)
  return (
    <div>
      <label className="block text-sm font-semibold text-slate-700 mb-1.5">{label}</label>
      <div className="relative">
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          className="input pr-10"
          required
        />
        <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
          {show ? '🙈' : '👁️'}
        </button>
      </div>
    </div>
  )
}
