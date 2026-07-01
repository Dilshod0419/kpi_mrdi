import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Eye, EyeOff, BarChart3, Users, FileText, Shield } from 'lucide-react'
import api from '../api'

const FEATURES = [
  { Icon: BarChart3, title: 'Real vaqt statistika', desc: 'Dashboard orqali barcha ko\'rsatkichlarni kuzating' },
  { Icon: Users,     title: 'Xodimlar boshqaruvi', desc: 'Markaz xodimlarini to\'liq boshqaring' },
  { Icon: FileText,  title: 'Avtomatik hisobot',   desc: 'Excel va PDF formatda hisobot oling' },
  { Icon: Shield,    title: 'Xavfsiz tizim',       desc: 'JWT autentifikatsiya bilan himoyalangan' },
]

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPass, setShowPass] = useState(false)
  const navigate = useNavigate()

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      const { data } = await api.post('/login', form)
      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      // Role ga qarab yo'naltirish
      if (data.user.role === 'employee') {
        navigate('/my')
      } else {
        navigate('/')
      }
    } catch {
      setError("Login yoki parol noto'g'ri")
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen flex">
      {/* Left */}
      <div className="hidden lg:flex w-[480px] shrink-0 bg-gradient-to-br from-stone-950 via-stone-900 to-stone-950 flex-col justify-between p-10 relative overflow-hidden">
        {/* BG decoration */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute -top-32 -left-32 w-96 h-96 bg-amber-600/10 rounded-full blur-3xl" />
          <div className="absolute -bottom-32 -right-32 w-96 h-96 bg-yellow-600/10 rounded-full blur-3xl" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-64 h-64 bg-amber-500/5 rounded-full blur-2xl" />
        </div>

        <div className="relative">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-12 h-12 rounded-2xl overflow-hidden bg-amber-500/10 flex items-center justify-center">
              <img src="/mrdi-logo.png" alt="MRDI" className="w-full h-full object-cover"
                onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex' }} />
              <span className="text-amber-400 font-black text-lg hidden">M</span>
            </div>
            <div>
              <p className="text-amber-400 font-bold text-base">MRDI</p>
              <p className="text-stone-500 text-xs">Kamoliddin Behzod nomidagi MRDI</p>
            </div>
          </div>

          <h1 className="text-4xl font-black text-white leading-tight mb-3">
            KPI Baholash<br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-yellow-300">
              Tizimi
            </span>
          </h1>
          <p className="text-stone-400 text-sm leading-relaxed mb-10">
            Raqamli ta'lim texnologiyalari markazi xodimlarining faoliyatini asosiy ko'rsatkichlar orqali baholash platformasi
          </p>

          <div className="space-y-4">
            {FEATURES.map(({ Icon, title, desc }) => (
              <div key={title} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon size={15} className="text-amber-400" />
                </div>
                <div>
                  <p className="text-white text-sm font-semibold">{title}</p>
                  <p className="text-stone-500 text-xs mt-0.5">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            {['A+', 'A', 'B', 'C'].map((g, i) => (
              <div key={g} className={`flex-1 rounded-xl p-2 text-center ${['bg-emerald-500/10 border border-emerald-500/20','bg-amber-500/10 border border-amber-500/20','bg-orange-500/10 border border-orange-500/20','bg-red-500/10 border border-red-500/20'][i]}`}>
                <p className={`text-lg font-black ${['text-emerald-400','text-amber-400','text-orange-400','text-red-400'][i]}`}>{g}</p>
                <p className="text-stone-500 text-[10px]">{['90-100','75-89','60-74','<60'][i]}</p>
              </div>
            ))}
          </div>
          <p className="text-stone-600 text-xs text-center">KPI baholash shkalasi</p>
        </div>
      </div>

      {/* Right */}
      <div className="flex-1 flex items-center justify-center p-6 bg-stone-50">
        <div className="w-full max-w-[400px]">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center gap-3 mb-8 justify-center">
            <div className="w-10 h-10 rounded-2xl overflow-hidden bg-amber-100 flex items-center justify-center">
              <img src="/mrdi-logo.png" alt="MRDI" className="w-full h-full object-cover"
                onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex' }} />
              <span className="text-amber-600 font-black hidden">M</span>
            </div>
            <div>
              <p className="font-bold text-stone-800">MRDI KPI Tizimi</p>
              <p className="text-stone-500 text-xs">Raqamli ta'lim texnologiyalari markazi</p>
            </div>
          </div>

          <div className="card p-8 shadow-xl shadow-stone-200/60">
            <div className="mb-7">
              <h2 className="text-2xl font-black text-stone-900">Xush kelibsiz 👋</h2>
              <p className="text-stone-500 text-sm mt-1">Tizimga kirish uchun ma'lumotlaringizni kiriting</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="label">Login</label>
                <input
                  type="text"
                  value={form.username}
                  onChange={e => setForm({ ...form, username: e.target.value })}
                  className="input"
                  placeholder="admin"
                  autoComplete="username"
                  required
                />
              </div>

              <div>
                <label className="label">Parol</label>
                <div className="relative">
                  <input
                    type={showPass ? 'text' : 'password'}
                    value={form.password}
                    onChange={e => setForm({ ...form, password: e.target.value })}
                    className="input pr-11"
                    placeholder="••••••••"
                    autoComplete="current-password"
                    required
                  />
                  <button type="button" onClick={() => setShowPass(!showPass)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-600 transition p-1">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-2 bg-red-50 border border-red-200 text-red-600 text-sm px-4 py-3 rounded-xl">
                  <span className="text-base">⚠️</span> {error}
                </div>
              )}

              <button type="submit" disabled={loading} className="btn-primary w-full justify-center py-3 text-base mt-2">
                {loading ? (
                  <span className="flex items-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z"/>
                    </svg>
                    Kirish...
                  </span>
                ) : 'Kirish →'}
              </button>
            </form>
          </div>

          <p className="text-center text-xs text-stone-400 mt-4">
            © 2025 MRDI · Raqamli ta'lim texnologiyalari markazi
          </p>
        </div>
      </div>
    </div>
  )
}
