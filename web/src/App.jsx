import { useMemo, useState } from 'react'
import './App.css'
import AdminLogin from './components/AdminLogin'
import AdminDashboard from './components/AdminDashboard'
import Assignments from './components/Assignments'
import Employees from './components/Employees'
import Projects from './components/Projects'
import NewDefect from './components/NewDefect'
import Layout from './components/Layout'
import { ToastProvider } from './components/Toast'

function App() {
  const [user, setUser] = useState(null)
  const [page, setPage] = useState('dashboard')

  const isAdmin = user?.role === 'admin'
  const isDeveloper = user?.role === 'developer'
  const isTester = user?.role === 'tester'

  const Sidebar = useMemo(() => (
    <div className="sidebar-nav">
      {isTester && <button onClick={() => setPage('newDefect')}>Report Defect</button>}
      {isAdmin && <>
        <button onClick={() => setPage('dashboard')}>Dashboard</button>
        <button onClick={() => setPage('assignments')}>Assignments</button>
        <button onClick={() => setPage('employees')}>Employees</button>
        <button onClick={() => setPage('projects')}>Projects</button>
      </>}
    </div>
  ), [isAdmin, isTester])

  return (
    <ToastProvider>
      <Layout
        sidebar={Sidebar}
        headerRight={
          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
            {!user && <>
              <button onClick={() => setUser({ role: 'tester', email: 'tester@example.com' })}>Tester</button>
              <button onClick={() => setUser({ role: 'developer', email: 'dev@example.com' })}>Developer</button>
            </>}
            {user ? (
              <>
                <span style={{ fontSize: 12, color: '#6b7280' }}>{user.email} ({user.role})</span>
                <button onClick={() => setUser(null)}>Logout</button>
              </>
            ) : (
              <></>
            )}
          </div>
        }
      >
        {!isAdmin && !isDeveloper && !isTester && (
          <AdminLogin onLogin={setUser} />
        )}

        {isTester && page === 'newDefect' && (
          <NewDefect reporterEmail={user.email} />
        )}
        {isAdmin && page === 'dashboard' && <AdminDashboard />}
        {isAdmin && page === 'assignments' && <Assignments />}
        {isAdmin && page === 'employees' && <Employees />}
        {isAdmin && page === 'projects' && <Projects />}
      </Layout>
    </ToastProvider>
  )
}

export default App
