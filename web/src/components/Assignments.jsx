import Modal from './Modal'
import { useToast } from './Toast'
import { useEffect, useState } from 'react'
import { db } from '../firebase'
import { collection, getDocs, updateDoc, doc, addDoc, deleteDoc } from 'firebase/firestore'

const Assignments = () => {
  const [defects, setDefects] = useState([])
  const [developers, setDevelopers] = useState([])
  const [testers, setTesters] = useState([])
  const [openId, setOpenId] = useState(null)
  const [assignmentForm, setAssignmentForm] = useState({
    assignee: '',
    notes: '',
    startDate: '',
    endDate: '',
    dueDate: '',
    employeeId: '',
    projectId: ''
  })
  const [loading, setLoading] = useState(false)
  const [skillFilter, setSkillFilter] = useState('')
  const [teamFilter, setTeamFilter] = useState('')
  const toast = useToast()

  useEffect(() => {
    const load = async () => {
      try {
        const [defectSnap, userSnap] = await Promise.all([
          getDocs(collection(db, 'defects')),
          getDocs(collection(db, 'users')),
        ])
        const defectsData = defectSnap.docs.map(d => ({ id: d.id, ...d.data() }))
        const users = userSnap.docs.map(d => ({ id: d.id, ...d.data() }))
        
        console.log('Loaded defects:', defectsData.length, defectsData)
        console.log('Loaded users:', users.length, users)
        
        setDefects(defectsData)
        setDevelopers(users.filter(u => u.role === 'developer'))
        setTesters(users.filter(u => u.role === 'tester'))
      } catch (error) {
        console.error('Error loading assignment data:', error)
      }
    }
    load()
  }, [])

  const assign = async (defectId, assignmentData) => {
    if (loading) return // Prevent multiple submissions
    
    try {
      setLoading(true)
      
      // Validate required fields
      if (!assignmentData.assignee) {
        toast.push('Please select an assignee', 'error')
        return
      }

      await updateDoc(doc(db, 'defects', defectId), { 
        assignee: assignmentData.assignee, 
        status: 'In Progress',
        assignmentNotes: assignmentData.notes,
        startDate: assignmentData.startDate,
        endDate: assignmentData.endDate,
        dueDate: assignmentData.dueDate,
        employeeId: assignmentData.employeeId,
        projectId: assignmentData.projectId,
        assignedAt: new Date().toISOString()
      })
      
      // Create assignment record
      await addDoc(collection(db, 'assignments'), {
        defectId,
        assignee: assignmentData.assignee,
        notes: assignmentData.notes,
        startDate: assignmentData.startDate,
        endDate: assignmentData.endDate,
        dueDate: assignmentData.dueDate,
        employeeId: assignmentData.employeeId,
        projectId: assignmentData.projectId,
        assignedAt: new Date().toISOString(),
        status: 'Assigned'
      })
      
      setDefects(ds => ds.map(d => d.id === defectId ? { 
        ...d, 
        assignee: assignmentData.assignee, 
        status: 'In Progress',
        assignmentNotes: assignmentData.notes,
        startDate: assignmentData.startDate,
        endDate: assignmentData.endDate,
        dueDate: assignmentData.dueDate,
        employeeId: assignmentData.employeeId,
        projectId: assignmentData.projectId
      } : d))
      
      console.log(`Notify ${assignmentData.assignee}: defect ${defectId} assigned`)
      toast.push('Assignment created successfully', 'success')
      setOpenId(null)
      setAssignmentForm({ assignee: '', notes: '', startDate: '', endDate: '', dueDate: '', employeeId: '', projectId: '' })
    } catch (error) {
      console.error('Error creating assignment:', error)
      toast.push('Error creating assignment', 'error')
    } finally {
      setLoading(false)
    }
  }

  const getFilteredUsers = () => {
    let users = [...developers, ...testers]
    if (skillFilter) {
      users = users.filter(u => u.skills?.includes(skillFilter))
    }
    if (teamFilter) {
      users = users.filter(u => u.team === teamFilter)
    }
    return users
  }

  const formatDate = (dateString) => {
    if (!dateString) return '-'
    try {
      // Handle both timestamp and date string formats
      const date = typeof dateString === 'number' ? new Date(dateString) : new Date(dateString)
      return date.toLocaleDateString()
    } catch (error) {
      console.error('Error formatting date:', error)
      return '-'
    }
  }

  const deleteDefect = async (defectId) => {
    if (!confirm('Are you sure you want to delete this defect? This action cannot be undone.')) {
      return
    }
    
    try {
      // Delete the defect
      await deleteDoc(doc(db, 'defects', defectId))
      
      // Also delete any associated assignments
      const assignmentsSnap = await getDocs(collection(db, 'assignments'))
      const assignmentsToDelete = assignmentsSnap.docs.filter(doc => doc.data().defectId === defectId)
      
      for (const assignmentDoc of assignmentsToDelete) {
        await deleteDoc(doc(db, 'assignments', assignmentDoc.id))
      }
      
      // Update local state
      setDefects(defects.filter(d => d.id !== defectId))
      
      toast.push('Defect deleted successfully', 'success')
    } catch (error) {
      console.error('Error deleting defect:', error)
      toast.push('Error deleting defect', 'error')
    }
  }

  const refreshData = async () => {
    try {
      const [defectSnap, userSnap] = await Promise.all([
        getDocs(collection(db, 'defects')),
        getDocs(collection(db, 'users')),
      ])
      const defectsData = defectSnap.docs.map(d => ({ id: d.id, ...d.data() }))
      const users = userSnap.docs.map(d => ({ id: d.id, ...d.data() }))
      
      setDefects(defectsData)
      setDevelopers(users.filter(u => u.role === 'developer'))
      setTesters(users.filter(u => u.role === 'tester'))
      
      toast.push('Data refreshed', 'success')
    } catch (error) {
      console.error('Error refreshing data:', error)
      toast.push('Error refreshing data', 'error')
    }
  }

  return (
    <section>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h2>Assignments</h2>
        <button onClick={refreshData} style={{ background: '#28A745', color: 'white', borderColor: '#28A745' }}>
          Refresh Data
        </button>
      </div>
      
      {/* Filters */}
      <div style={{ display: 'flex', gap: 12, marginBottom: 16, justifyContent: 'center' }}>
        <div>
          <label>Skill Filter:</label>
          <select value={skillFilter} onChange={(e) => setSkillFilter(e.target.value)}>
            <option value="">All Skills</option>
            <option value="Frontend">Frontend</option>
            <option value="Backend">Backend</option>
            <option value="Full Stack">Full Stack</option>
            <option value="QA">QA</option>
          </select>
        </div>
        <div>
          <label>Team Filter:</label>
          <select value={teamFilter} onChange={(e) => setTeamFilter(e.target.value)}>
            <option value="">All Teams</option>
            <option value="Development">Development</option>
            <option value="Testing">Testing</option>
            <option value="DevOps">DevOps</option>
          </select>
        </div>
      </div>

      {/* Assignment List */}
      <div style={{ display: 'grid', gap: 12 }}>
        {defects.length === 0 ? (
          <div className="card" style={{ padding: 24, textAlign: 'center' }}>
            <h3>No Defects Available for Assignment</h3>
            <p>There are currently no defects in the system. Create some defects first using the "Report Defect" feature.</p>
            <div style={{ marginTop: 16 }}>
              <button onClick={() => {
                // Add some sample defects for testing
                const sampleDefects = [
                  {
                    title: 'Login button not working',
                    description: 'Users cannot log in to the system',
                    severity: 'High',
                    project: 'Web App',
                    status: 'Open',
                    reporter: 'tester@example.com',
                    createdAt: Date.now()
                  },
                  {
                    title: 'Database connection timeout',
                    description: 'Application times out when connecting to database',
                    severity: 'Critical',
                    project: 'Backend API',
                    status: 'Open',
                    reporter: 'tester@example.com',
                    createdAt: Date.now()
                  },
                  {
                    title: 'UI layout broken on mobile',
                    description: 'Mobile view has overlapping elements',
                    severity: 'Medium',
                    project: 'Frontend',
                    status: 'Open',
                    reporter: 'tester@example.com',
                    createdAt: Date.now()
                  }
                ]
                
                sampleDefects.forEach(async (defect) => {
                  try {
                    await addDoc(collection(db, 'defects'), defect)
                  } catch (error) {
                    console.error('Error adding sample defect:', error)
                  }
                })
                
                toast.push('Sample defects added! Refresh the page to see them.', 'success')
                setTimeout(() => window.location.reload(), 1000)
              }}>
                Add Sample Defects
              </button>
            </div>
          </div>
        ) : (
          defects.map(d => (
          <div key={d.id} className="card" style={{ padding: 16 }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr 1fr 1fr auto auto', gap: 12, alignItems: 'center' }}>
              <div>
                <strong>Assignment ID:</strong> {d.id.slice(0,8)}
              </div>
              <div>
                <strong>Title:</strong> {d.title}
              </div>
              <div>
                <strong>Status:</strong> 
                <span className={`badge ${
                  (d.status||'Open') === 'Open' ? 'badge-open' :
                  (d.status) === 'In Progress' ? 'badge-inprogress' :
                  (d.status) === 'Resolved' ? 'badge-resolved' : 'badge-closed'
                }`} style={{ marginLeft: 8 }}>{d.status || 'Open'}</span>
              </div>
              <div>
                <strong>Reported:</strong> {formatDate(d.createdAt)}
              </div>
              <div>
                <strong>Employee ID:</strong> {d.employeeId || '-'}
              </div>
              <div>
                <strong>Project ID:</strong> {d.projectId || '-'}
              </div>
              <button onClick={() => setOpenId(d.id)}>Assign</button>
              <button 
                onClick={() => deleteDefect(d.id)}
                style={{ background: '#DC3545', color: 'white', borderColor: '#DC3545' }}
              >
                Delete
              </button>
            </div>
            
            {d.assignee && (
              <div style={{ marginTop: 8, padding: 8, background: '#f9f9f9', borderRadius: 4 }}>
                <strong>Current Assignment:</strong> {d.assignee} | 
                <strong> Employee ID:</strong> {d.employeeId || '-'} | 
                <strong> Project ID:</strong> {d.projectId || '-'} | 
                <strong> Due:</strong> {formatDate(d.dueDate)} | 
                <strong> Notes:</strong> {d.assignmentNotes || 'None'}
              </div>
            )}
          </div>
          ))
        )}
      </div>

      {/* Assignment Modal */}
      <Modal open={openId !== null} title={`Assign Defect: ${defects.find(d => d.id === openId)?.title}`} onClose={()=>{
        setOpenId(null)
        setAssignmentForm({ assignee: '', notes: '', startDate: '', endDate: '', dueDate: '', employeeId: '', projectId: '' })
      }}
        footer={
          <>
            <button onClick={()=>{
              setOpenId(null)
              setAssignmentForm({ assignee: '', notes: '', startDate: '', endDate: '', dueDate: '', employeeId: '', projectId: '' })
            }}>Cancel</button>
            <button 
              disabled={loading}
              onClick={() => {
                const defect = defects.find(d => d.id === openId)
                if (defect) {
                  assign(openId, assignmentForm)
                }
              }}
            >
              {loading ? 'Assigning...' : 'Assign'}
            </button>
          </>
        }>
        <div style={{ display: 'grid', gap: 12 }}>
          <div>
            <label>Assignee:</label>
            <select value={assignmentForm.assignee} onChange={(e) => setAssignmentForm({...assignmentForm, assignee: e.target.value})}>
              <option value="">Select Assignee</option>
              {getFilteredUsers().map(user => (
                <option key={user.id} value={user.email}>
                  {user.name} ({user.role}) - {user.email}
                </option>
              ))}
            </select>
          </div>
          
          <div>
            <label>Assignment Notes:</label>
            <textarea 
              placeholder="Add context or instructions for the assignee..."
              value={assignmentForm.notes} 
              onChange={(e) => setAssignmentForm({...assignmentForm, notes: e.target.value})}
              rows={3}
            />
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
            <div>
              <label>Employee ID:</label>
              <input 
                placeholder="Enter employee ID"
                value={assignmentForm.employeeId} 
                onChange={(e) => setAssignmentForm({...assignmentForm, employeeId: e.target.value})}
              />
            </div>
            <div>
              <label>Project ID:</label>
              <input 
                placeholder="Enter project ID"
                value={assignmentForm.projectId} 
                onChange={(e) => setAssignmentForm({...assignmentForm, projectId: e.target.value})}
              />
            </div>
          </div>
          
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 8 }}>
            <div>
              <label>Start Date:</label>
              <input 
                type="date" 
                value={assignmentForm.startDate} 
                onChange={(e) => setAssignmentForm({...assignmentForm, startDate: e.target.value})}
              />
            </div>
            <div>
              <label>End Date:</label>
              <input 
                type="date" 
                value={assignmentForm.endDate} 
                onChange={(e) => setAssignmentForm({...assignmentForm, endDate: e.target.value})}
              />
            </div>
            <div>
              <label>Due Date:</label>
              <input 
                type="date" 
                value={assignmentForm.dueDate} 
                onChange={(e) => setAssignmentForm({...assignmentForm, dueDate: e.target.value})}
              />
            </div>
          </div>
        </div>
      </Modal>
    </section>
  )
}

export default Assignments


