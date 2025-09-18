import { useState } from 'react'

const AdminLogin = ({ onLogin }) => {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (e) => {
    e.preventDefault()
    if (email === 'admin@admin.com' && password === '123456') {
      onLogin?.({ role: 'admin', email })
    } else {
      setError('Invalid credentials')
    }
  }

  return (
    <section>
      <div className="card" style={{ maxWidth: 360, margin: '40px auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 8 }}>
          <div style={{ fontSize: 36 }}>🐞</div>
          <h2 style={{ margin: '8px 0' }}>Defect Manager</h2>
        </div>
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 8 }}>
          <input placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} />
          <input placeholder="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          <button type="submit" style={{ background: 'var(--primary)', color: '#fff', borderColor: 'var(--primary)' }}>Login</button>
          {error && <div style={{ color: '#DC3545', fontSize: 12 }}>{error}</div>}
        </form>
      </div>
    </section>
  )
}

export default AdminLogin


