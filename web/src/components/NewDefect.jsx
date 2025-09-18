import { useEffect, useState } from 'react'
import { db } from '../firebase'
import { collection, addDoc, getDocs } from 'firebase/firestore'

const NewDefect = ({ reporterEmail }) => {
  const [form, setForm] = useState({ title: '', description: '', severity: 'Low', project: '' })
  const [projects, setProjects] = useState([])
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    getDocs(collection(db, 'projects')).then(snap => {
      setProjects(snap.docs.map(d => ({ id: d.id, ...d.data() })))
    }).catch(console.error)
  }, [])

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    try {
      await addDoc(collection(db, 'defects'), {
        ...form,
        status: 'Open',
        reporter: reporterEmail || 'tester@example.com',
        createdAt: Date.now(),
      })
      setForm({ title: '', description: '', severity: 'Low', project: '' })
      console.log('Email mock: New defect reported')
      alert('Defect submitted')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section>
      <h2>Report New Defect</h2>
      <form onSubmit={submit} style={{ display: 'grid', gap: 8, maxWidth: 640, margin: '0 auto' }}>
        <input placeholder="Title" value={form.title} onChange={(e)=>setForm({ ...form, title: e.target.value })} required />
        <textarea placeholder="Description" value={form.description} onChange={(e)=>setForm({ ...form, description: e.target.value })} required />
        <div style={{ display: 'flex', gap: 8 }}>
          <select value={form.severity} onChange={(e)=>setForm({ ...form, severity: e.target.value })}>
            <option>Low</option>
            <option>Medium</option>
            <option>High</option>
            <option>Critical</option>
          </select>
          <select value={form.project} onChange={(e)=>setForm({ ...form, project: e.target.value })} required>
            <option value="">Select project</option>
            {projects.map(p => <option key={p.id} value={p.name}>{p.name}</option>)}
          </select>
        </div>
        <button disabled={saving} type="submit">{saving ? 'Saving...' : 'Submit'}</button>
      </form>
    </section>
  )
}

export default NewDefect


