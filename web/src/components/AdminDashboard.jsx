import { useEffect, useState } from 'react'
import { db } from '../firebase'
import { collection, getDocs, updateDoc, doc } from 'firebase/firestore'

const AdminDashboard = () => {
  const [defects, setDefects] = useState([])
  const [users, setUsers] = useState([])
  const [filter, setFilter] = useState('')

  useEffect(() => {
    const load = async () => {
      try {
        const [defSnap, userSnap] = await Promise.all([
          getDocs(collection(db, 'defects')),
          getDocs(collection(db, 'users')),
        ])
        setDefects(defSnap.docs.map(d => ({ id: d.id, ...d.data() })))
        setUsers(userSnap.docs.map(d => ({ id: d.id, ...d.data() })))
      } catch (e) {
        console.error('Failed to load dashboard data', e)
      }
    }
    load()
  }, [])

  const setStatus = async (id, status) => {
    await updateDoc(doc(db, 'defects', id), { status })
    setDefects(ds => ds.map(d => d.id === id ? { ...d, status } : d))
  }

  const shown = filter ? defects.filter(d => d.status === filter) : defects

  const metrics = {
    total: defects.length,
    open: defects.filter(d => (d.status||'Open') === 'Open').length,
    projects: new Set(defects.map(d => d.project)).size,
    users: users.length,
  }

  return (
    <section>
      <h2 style={{ textAlign: 'left' }}>Admin Dashboard</h2>
      <div className="cards">
        <div className="card"><h3>Total Defects</h3><div className="metric">{metrics.total}</div></div>
        <div className="card"><h3>Open Defects</h3><div className="metric">{metrics.open}</div></div>
        <div className="card"><h3>Projects</h3><div className="metric">{metrics.projects}</div></div>
        <div className="card"><h3>Assignees</h3><div className="metric">{metrics.users}</div></div>
      </div>

      <div style={{ display: 'flex', gap: 8, alignItems: 'center', justifyContent: 'space-between', margin: '8px 0' }}>
        <div>
          <label>Status Filter: </label>
          <select value={filter} onChange={(e) => setFilter(e.target.value)}>
            <option value="">All</option>
            <option>Open</option>
            <option>In Progress</option>
            <option>Resolved</option>
            <option>Closed</option>
          </select>
        </div>
      </div>

      <table className="table">
        <thead>
          <tr>
            <th>Title</th>
            <th>Project</th>
            <th>Severity</th>
            <th>Status</th>
            <th>Assignee</th>
            <th>Quick Set</th>
          </tr>
        </thead>
        <tbody>
          {shown.map(d => (
            <tr key={d.id}>
              <td>{d.title}</td>
              <td>{d.project || '-'}</td>
              <td>{d.severity || '-'}</td>
              <td>
                <span className={`badge ${
                  (d.status||'Open') === 'Open' ? 'badge-open' :
                  (d.status) === 'In Progress' ? 'badge-inprogress' :
                  (d.status) === 'Resolved' ? 'badge-resolved' : 'badge-closed'
                }`}>{d.status || 'Open'}</span>
              </td>
              <td>{d.assignee || '-'}</td>
              <td>
                <select value={d.status || 'Open'} onChange={(e)=>setStatus(d.id, e.target.value)}>
                  <option>Open</option>
                  <option>In Progress</option>
                  <option>Resolved</option>
                  <option>Closed</option>
                </select>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

export default AdminDashboard


