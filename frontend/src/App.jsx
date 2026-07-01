import React from 'react'
import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import EmployeeLayout from './components/EmployeeLayout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Employees from './pages/Employees'
import KpiForm from './pages/KpiForm'
import KpiList from './pages/KpiList'
import Report from './pages/Report'
import Settings from './pages/Settings'
import EmployeeDashboard from './pages/EmployeeDashboard'

function getUser() {
  try { return JSON.parse(localStorage.getItem('user') || '{}') } catch { return {} }
}

function PrivateRoute({ children }) {
  return localStorage.getItem('token') ? children : <Navigate to="/login" />
}

function AdminRoute({ children }) {
  const user = getUser()
  if (!localStorage.getItem('token')) return <Navigate to="/login" />
  if (user.role !== 'admin') return <Navigate to="/my" />
  return children
}

function EmployeeRoute({ children }) {
  const user = getUser()
  if (!localStorage.getItem('token')) return <Navigate to="/login" />
  if (user.role === 'admin') return <Navigate to="/" />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      {/* Admin routes */}
      <Route path="/" element={<AdminRoute><Layout /></AdminRoute>}>
        <Route index element={<Dashboard />} />
        <Route path="employees" element={<Employees />} />
        <Route path="kpi/new" element={<KpiForm />} />
        <Route path="kpi" element={<KpiList />} />
        <Route path="report" element={<Report />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Employee routes */}
      <Route path="/my" element={<EmployeeRoute><EmployeeLayout /></EmployeeRoute>}>
        <Route index element={<EmployeeDashboard />} />
        <Route path="settings" element={<Settings />} />
      </Route>

      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  )
}
