import React from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { LayoutDashboard, Settings, LogOut } from 'lucide-react'

export default function EmployeeLayout() {
  const navigate = useNavigate()
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const initials = user.full_name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'X'

  function logout() {
    localStorage.clear()
    navigate('/login')
  }

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[220px] shrink-0 flex flex-col bg-gradient-to-b from-stone-950 via-stone-900 to-stone-950 border-r border-amber-900/20">
        {/* Logo */}
        <div className="flex items-center gap-2.5 px-4 py-4 border-b border-amber-900/20">
          <div className="w-9 h-9 rounded-xl overflow-hidden bg-amber-500/10 flex items-center justify-center shrink-0">
            <img src="/mrdi-logo.png" alt="MRDI" className="w-full h-full object-cover"
              onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex' }} />
            <span className="text-amber-400 font-black text-xs hidden">M</span>
          </div>
          <div className="min-w-0">
            <p className="text-amber-400 font-bold text-sm leading-none">MRDI</p>
            <p className="text-stone-400 text-[10px] mt-0.5 truncate">KPI Tizimi</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 space-y-0.5">
          <NavLink to="/my" end
            className={({ isActive }) => `nav-item ${isActive ? 'nav-active' : ''}`}>
            <LayoutDashboard size={18} className="shrink-0" />
            <span>Mening KPI</span>
          </NavLink>
          <NavLink to="/my/settings"
            className={({ isActive }) => `nav-item ${isActive ? 'nav-active' : ''}`}>
            <Settings size={18} className="shrink-0" />
            <span>Sozlamalar</span>
          </NavLink>
        </nav>

        {/* User */}
        <div className="border-t border-amber-900/20 p-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center text-white font-bold text-xs shrink-0">
              {initials}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-semibold truncate">{user.full_name}</p>
              <p className="text-amber-600 text-[10px]">Xodim</p>
            </div>
            <button onClick={logout} className="text-stone-500 hover:text-red-400 transition p-1 rounded-lg hover:bg-white/10">
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        <header className="bg-white border-b border-stone-100 px-6 py-3.5 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-base font-bold text-stone-800">Mening KPI natijalarim</h1>
            <p className="text-xs text-stone-400">Kamoliddin Behzod nomidagi MRDI · Raqamli ta'lim texnologiyalari markazi</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-stone-700">{user.full_name}</p>
              <p className="text-xs text-stone-400">Xodim</p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white font-bold text-xs shadow-sm">
              {initials}
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-auto p-6 bg-stone-50/50">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
