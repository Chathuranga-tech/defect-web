import { useEffect, useState } from 'react'
import { db } from '../firebase'
import { collection, addDoc, getDocs, deleteDoc, doc, updateDoc } from 'firebase/firestore'

const Employees = () => {
  const [users, setUsers] = useState([])
  const [form, setForm] = useState({ employeeId: '', name: '', email: '', role: 'tester', projectId: '' })

  const load = async () => {
    const snap = await getDocs(collection(db, 'users'))
    setUsers(snap.docs.map(d => ({ id: d.id, ...d.data() })))
  }

  useEffect(() => { load().catch(console.error) }, [])

  const add = async (e) => {
    e.preventDefault()
    if (!form.employeeId || !form.name || !form.email) return
    await addDoc(collection(db, 'users'), form)
    setForm({ employeeId: '', name: '', email: '', role: 'tester', projectId: '' })
    await load()
  }

  const remove = async (id) => {
    if (!confirm('Delete this user?')) return
    await deleteDoc(doc(db, 'users', id))
    await load()
  }

  const promote = async (id, role) => {
    await updateDoc(doc(db, 'users', id), { role })
    await load()
  }

  return (
    <section>
      <h2>Employees</h2>
      <form onSubmit={add} style={{ display: 'grid', gap: 6, gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr auto', maxWidth: 1200, margin: '0 auto' }}>
        <input placeholder="Employee ID" value={form.employeeId} onChange={(e)=>setForm({ ...form, employeeId: e.target.value })} />
        <input placeholder="Name" value={form.name} onChange={(e)=>setForm({ ...form, name: e.target.value })} />
        <input placeholder="Email" value={form.email} onChange={(e)=>setForm({ ...form, email: e.target.value })} />
        <input placeholder="Project ID" value={form.projectId} onChange={(e)=>setForm({ ...form, projectId: e.target.value })} />
        <select value={form.role} onChange={(e)=>setForm({ ...form, role: e.target.value })}>
          <option value="tester">Tester</option>
          <option value="developer">Developer</option>
        </select>
        <button type="submit">Add</button>
      </form>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {users.map(u => (
          <li key={u.id} style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr 1.6fr 1fr 1fr auto auto', gap: 12, alignItems: 'center', padding: 6 }}>
            <span style={{ minWidth: 120, textAlign: 'left', color: '#6b7280' }}>{u.employeeId || '-'}</span>
            <span style={{ minWidth: 180, textAlign: 'left' }}>{u.name}</span>
            <span style={{ minWidth: 240, textAlign: 'left' }}>{u.email}</span>
            <span style={{ minWidth: 120, textAlign: 'left', color: '#6b7280' }}>{u.projectId || '-'}</span>
            <span>{u.role}</span>
            <select value={u.role} onChange={(e)=>promote(u.id, e.target.value)}>
              <option value="tester">Tester</option>
              <option value="developer">Developer</option>
            </select>
            <button onClick={() => remove(u.id)}>Delete</button>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default Employees


