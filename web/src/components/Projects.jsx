import { useEffect, useState } from 'react'
import { db } from '../firebase'
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore'

const Projects = () => {
  const [projects, setProjects] = useState([])
  const [projectId, setProjectId] = useState('')
  const [name, setName] = useState('')
  const [employeeId, setEmployeeId] = useState('')
  const [startDate, setStartDate] = useState('')
  const [endDate, setEndDate] = useState('')

  const load = async () => {
    const snap = await getDocs(collection(db, 'projects'))
    setProjects(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  }

  useEffect(() => { load().catch(console.error) }, [])

  const add = async (e) => {
    e.preventDefault()
    if (!projectId || !name || !employeeId || !startDate || !endDate) return
    await addDoc(collection(db, 'projects'), { projectId, name, employeeId, startDate, endDate })
    setProjectId('')
    setName('')
    setEmployeeId('')
    setStartDate('')
    setEndDate('')
    await load()
  }

  const remove = async (id) => {
    if (!confirm('Delete this project?')) return
    await deleteDoc(doc(db, 'projects', id))
    await load()
  }

  const rename = async (id, newName) => {
    await updateDoc(doc(db, 'projects', id), { name: newName })
    await load()
  }

  return (
    <section>
      <h2>Projects</h2>
      <form onSubmit={add} style={{ display: 'grid', gap: 8, gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr auto', maxWidth: 1000, margin: '0 auto' }}>
        <input placeholder="Project ID" value={projectId} onChange={(e)=>setProjectId(e.target.value)} />
        <input placeholder="Project name" value={name} onChange={(e)=>setName(e.target.value)} />
        <input placeholder="Employee ID" value={employeeId} onChange={(e)=>setEmployeeId(e.target.value)} />
        <input type="date" placeholder="Start Date" value={startDate} onChange={(e)=>setStartDate(e.target.value)} />
        <input type="date" placeholder="End Date" value={endDate} onChange={(e)=>setEndDate(e.target.value)} />
        <button type="submit">Add</button>
      </form>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {projects.map(p => (
          <li key={p.id} style={{ display: 'grid', gridTemplateColumns: '1fr 2fr 1fr 1fr 1fr auto', gap: 12, alignItems: 'center', padding: 6 }}>
            <span style={{ minWidth: 120, color: '#6b7280', textAlign: 'left' }}>{p.projectId || '-'}</span>
            <input style={{ minWidth: 200 }} value={p.name} onChange={(e)=>rename(p.id, e.target.value)} />
            <span style={{ minWidth: 100, color: '#6b7280', textAlign: 'left' }}>{p.employeeId || '-'}</span>
            <span style={{ minWidth: 100, color: '#6b7280', textAlign: 'left' }}>{p.startDate || '-'}</span>
            <span style={{ minWidth: 100, color: '#6b7280', textAlign: 'left' }}>{p.endDate || '-'}</span>
            <button onClick={() => remove(p.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Projects


