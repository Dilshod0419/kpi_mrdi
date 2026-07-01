import React, { useState } from 'react'
import { Outlet, NavLink, useNavigate, useLocation } from 'react-router-dom'
import {
  LayoutDashboard, Users, ClipboardList, PenSquare,
  FileBarChart2, Settings, LogOut, ChevronLeft, ChevronRight,
  Palette
} from 'lucide-react'

const NAV = [
  { to: '/',          label: 'Dashboard',    Icon: LayoutDashboard },
  { to: '/employees', label: 'Xodimlar',     Icon: Users },
  { to: '/kpi',       label: 'KPI Ro\'yxat', Icon: ClipboardList },
  { to: '/kpi/new',   label: 'KPI Kiritish', Icon: PenSquare },
  { to: '/report',    label: 'Hisobot',      Icon: FileBarChart2 },
  { to: '/settings',  label: 'Sozlamalar',   Icon: Settings },
]

const PAGE_TITLES = {
  '/': 'Dashboard', '/employees': 'Xodimlar', '/kpi': "KPI Ro'yxat",
  '/kpi/new': 'KPI Kiritish', '/report': 'Hisobot', '/settings': 'Sozlamalar',
}

export default function Layout() {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const user = JSON.parse(localStorage.getItem('user') || '{}')
  const [collapsed, setCollapsed] = useState(false)

  const title = PAGE_TITLES[pathname] || 'KPI Tizimi'
  const initials = user.full_name?.split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase() || 'AD'

  return (
    <div className="flex h-screen overflow-hidden">
      {/* ── Sidebar ── */}
      <aside
        className={`${collapsed ? 'w-[68px]' : 'w-[240px]'} shrink-0 flex flex-col
          bg-gradient-to-b from-stone-950 via-stone-900 to-stone-950
          border-r border-amber-900/20 transition-all duration-200`}
      >
        {/* Logo */}
        <div className={`flex items-center ${collapsed ? 'justify-center px-3' : 'px-4'} py-4 border-b border-amber-900/20`}>
          {!collapsed && (
            <div className="flex items-center gap-2.5 flex-1 min-w-0">
              <div className="w-9 h-9 rounded-xl overflow-hidden shrink-0 bg-amber-500/10 flex items-center justify-center">
                <img src="/mrdi-logo.png" alt="MRDI" className="w-full h-full object-cover"
                  onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex' }} />
                <span className="text-amber-400 font-black text-xs hidden">M</span>
              </div>
              <div className="min-w-0">
                <p className="text-amber-400 font-bold text-sm leading-none">MRDI</p>
                <p className="text-stone-400 text-[10px] mt-0.5 truncate">KPI Baholash Tizimi</p>
              </div>
            </div>
          )}
          {collapsed && (
            <div className="w-8 h-8 rounded-xl overflow-hidden bg-amber-500/10 flex items-center justify-center mb-1">
              <img src="/mrdi-logo.png" alt="MRDI" className="w-full h-full object-cover"
                onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex' }} />
              <span className="text-amber-400 font-black text-xs hidden">M</span>
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="w-7 h-7 rounded-lg bg-white/5 hover:bg-amber-500/20 flex items-center justify-center text-stone-400 hover:text-amber-400 transition shrink-0"
          >
            {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 space-y-0.5 overflow-y-auto">
          {NAV.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              title={collapsed ? label : undefined}
              className={({ isActive }) =>
                `nav-item ${isActive ? 'nav-active' : ''} ${collapsed ? 'justify-center px-0 mx-2' : ''}`
              }
            >
              <Icon size={18} className="shrink-0" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User */}
        <div className={`border-t border-amber-900/20 p-3 ${collapsed ? 'flex justify-center' : ''}`}>
          {collapsed ? (
            <button onClick={() => { localStorage.clear(); navigate('/login') }}
              title="Chiqish"
              className="w-9 h-9 rounded-xl bg-white/5 hover:bg-red-500/20 flex items-center justify-center text-stone-400 hover:text-red-400 transition">
              <LogOut size={16} />
            </button>
          ) : (
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-500 flex items-center justify-center text-white font-bold text-xs shrink-0">
                {initials}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-white text-xs font-semibold truncate">{user.full_name}</p>
                <p className="text-amber-600 text-[10px]">Administrator</p>
              </div>
              <button onClick={() => { localStorage.clear(); navigate('/login') }}
                className="text-stone-500 hover:text-red-400 transition p-1 rounded-lg hover:bg-white/10">
                <LogOut size={15} />
              </button>
            </div>
          )}
        </div>
      </aside>

      {/* ── Main ── */}
      <div className="flex-1 flex flex-col overflow-hidden min-w-0">
        {/* Header */}
        <header className="bg-white border-b border-stone-100 px-6 py-3.5 flex items-center justify-between shrink-0">
          <div>
            <h1 className="text-base font-bold text-stone-800">{title}</h1>
            <p className="text-xs text-stone-400">Kamoliddin Behzod nomidagi MRDI · Raqamli ta'lim texnologiyalari markazi</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-semibold text-stone-700">{user.full_name}</p>
              <p className="text-xs text-stone-400">Administrator</p>
            </div>
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center text-white font-bold text-xs shadow-sm">
              {initials}
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-auto p-6 bg-stone-50/50">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
