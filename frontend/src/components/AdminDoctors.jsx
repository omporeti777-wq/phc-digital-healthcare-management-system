import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getDoctors, createDoctor, updateDoctor, deleteDoctor, toggleDoctorDuty } from '../api/doctors'

export default function AdminDoctors() {
  const [doctors, setDoctors] = useState([])
  const [loading, setLoading] = useState(true)
  const [selectedDept, setSelectedDept] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [toastMessage, setToastMessage] = useState('')

  const initialForm = {
    name: '',
    designation: '',
    qualification: '',
    registrationNo: '',
    department: 'General Medicine',
    room: 'OPD Room 01',
    timings: 'Mon–Sat: 9:00 AM – 1:00 PM',
    experience: '5 Years Experience',
    languages: 'Marathi, Hindi, English',
    status: 'On Duty Today',
    icon: '👨‍⚕️'
  }

  const [form, setForm] = useState(initialForm)

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 4500)
  }

  const loadData = async () => {
    setLoading(true)
    const list = await getDoctors()
    setDoctors(list)
    setLoading(false)
  }

  useEffect(() => {
    loadData()
    const handleSync = () => loadData()
    window.addEventListener('phcDoctorsUpdated', handleSync)
    return () => window.removeEventListener('phcDoctorsUpdated', handleSync)
  }, [])

  const handleOpenAdd = () => {
    setEditingId(null)
    setForm(initialForm)
    setShowModal(true)
  }

  const handleOpenEdit = (doc) => {
    setEditingId(doc.id)
    setForm({
      name: doc.name || '',
      designation: doc.designation || '',
      qualification: doc.qualification || '',
      registrationNo: doc.registrationNo || '',
      department: doc.department || 'General Medicine',
      room: doc.room || '',
      timings: doc.timings || '',
      experience: doc.experience || '',
      languages: doc.languages || '',
      status: doc.status || 'On Duty Today',
      icon: doc.icon || '👨‍⚕️'
    })
    setShowModal(true)
  }

  const handleToggleDuty = async (doc) => {
    const updated = await toggleDoctorDuty(doc.id)
    if (updated) {
      showToast(`✓ ${doc.name} status switched to ${updated.status}`)
      loadData()
    }
  }

  const handleDelete = async (doc) => {
    if (!window.confirm(`Permanently remove ${doc.name} from the medical roster?`)) return
    await deleteDoctor(doc.id)
    showToast(`✓ Removed ${doc.name} from directory`)
    loadData()
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return

    if (editingId) {
      await updateDoctor(editingId, form)
      showToast(`✓ Doctor details for ${form.name} updated successfully!`)
    } else {
      await createDoctor(form)
      showToast(`✓ New doctor ${form.name} added to roster and directory!`)
    }

    setShowModal(false)
    loadData()
  }

  const departments = ['ALL', 'General Medicine', 'Maternal Care', 'AYUSH', 'Dental', 'Pediatrics', 'Diagnostics']

  const filteredDoctors = doctors.filter((doc) => {
    const matchesDept = selectedDept === 'ALL' || doc.department.toLowerCase().includes(selectedDept.toLowerCase())
    const q = searchQuery.toLowerCase()
    const matchesQuery =
      searchQuery === '' ||
      doc.name.toLowerCase().includes(q) ||
      doc.department.toLowerCase().includes(q) ||
      (doc.qualification && doc.qualification.toLowerCase().includes(q)) ||
      (doc.room && doc.room.toLowerCase().includes(q))

    return matchesDept && matchesQuery
  })

  const onDutyCount = doctors.filter((d) => d.status === 'On Duty Today').length

  return (
    <div className="admin-page-container">
      {/* Locked Sticky Admin Header */}
      <div className="admin-header-sticky-wrapper">
        <header className="admin-site-header">
          <div className="admin-header-top-row">
            <Link className="brand" to="/">
              <span className="brand-mark">✚</span> PHC Amirza
            </Link>
            <span className="admin-user-badge">
              Administrative Panel &bull; <strong>Medical Officers & Doctors Directory</strong>
            </span>
          </div>

          <div className="admin-nav-action-bar">
            <Link to="/admin/dashboard" className="admin-back-btn">
              <span className="back-arrow">←</span>
              <strong>Back to Admin Dashboard</strong>
            </Link>
            <div className="admin-suite-nav-pills">
              <Link to="/admin/dashboard" className="suite-pill">📊 Overview</Link>
              <Link to="/admin/doctors" className="suite-pill active">👨‍⚕️ Doctors</Link>
              <Link to="/admin/alerts" className="suite-pill">📢 Alerts</Link>
              <Link to="/admin/medicines" className="suite-pill">💊 Medicines</Link>
              <Link to="/staff/dashboard" className="suite-pill">📋 Queue</Link>
              <Link to="/" className="suite-pill exit-pill">🏠 Public Site</Link>
            </div>
          </div>
        </header>
      </div>

      <main className="dashboard admin-doctors-page" style={{ maxWidth: '1400px', margin: '0 auto', padding: '1.5rem 2rem' }}>

      {/* Title & Action Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', margin: '1.8rem 0 1.2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <p className="eyebrow">Medical Roster Management</p>
          <h1 style={{ margin: '0 0 0.4rem', fontSize: '2.2rem', color: '#16433e' }}>Manage Doctors & Rosters</h1>
          <p style={{ color: '#527c76', margin: 0, maxWidth: '750px' }}>
            Add new medical officers, modify consultation rooms, update OPD hours, and toggle live duty availability. Changes synchronize in real time across the public homepage and patient booking forms.
          </p>
        </div>

        <button
          type="button"
          className="button primary"
          onClick={handleOpenAdd}
          style={{ padding: '0.75rem 1.4rem', fontSize: '0.95rem', boxShadow: '0 4px 14px rgba(13, 130, 118, 0.3)' }}
        >
          ➕ Add New Doctor
        </button>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div style={{ padding: '0.85rem 1.2rem', borderRadius: '12px', background: '#dcfce7', border: '1px solid #86efac', color: '#14532d', fontWeight: '700', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 4px 12px rgba(22, 101, 52, 0.08)' }}>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Fast Metric Summary Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '1.2rem', marginBottom: '2rem' }}>
        <div style={{ background: '#ffffff', border: '1px solid #d7ebe1', borderLeft: '4px solid #115951', padding: '1.2rem 1.4rem', borderRadius: '14px', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: '700', color: '#5b807b', textTransform: 'uppercase' }}>Total Registered Doctors</span>
          <h2 style={{ fontSize: '2.1rem', margin: '0.3rem 0 0', color: '#115951' }}>{doctors.length}</h2>
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #d7ebe1', borderLeft: '4px solid #16a34a', padding: '1.2rem 1.4rem', borderRadius: '14px', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: '700', color: '#5b807b', textTransform: 'uppercase' }}>Currently On Duty</span>
          <h2 style={{ fontSize: '2.1rem', margin: '0.3rem 0 0', color: '#16a34a', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            {onDutyCount} <span style={{ width: '10px', height: '10px', borderRadius: '50%', background: '#16a34a', animation: 'pulseDot 1.8s infinite' }} />
          </h2>
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #d7ebe1', borderLeft: '4px solid #0284c7', padding: '1.2rem 1.4rem', borderRadius: '14px', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: '700', color: '#5b807b', textTransform: 'uppercase' }}>Clinical Specialties</span>
          <h2 style={{ fontSize: '2.1rem', margin: '0.3rem 0 0', color: '#0284c7' }}>5 Departments</h2>
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #d7ebe1', borderLeft: '4px solid #d97706', padding: '1.2rem 1.4rem', borderRadius: '14px', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: '700', color: '#5b807b', textTransform: 'uppercase' }}>Casualty Ready</span>
          <h2 style={{ fontSize: '1.2rem', margin: '0.5rem 0 0', color: '#d97706', fontWeight: '800' }}>24/7 Coverage</h2>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.8rem', background: '#f5faf7', padding: '0.9rem 1.2rem', borderRadius: '14px', border: '1px solid #d7ebe1' }}>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {departments.map((dept) => (
            <button
              key={dept}
              type="button"
              className={`chip ${selectedDept === dept ? 'active' : ''}`}
              onClick={() => setSelectedDept(dept)}
              style={{
                padding: '0.4rem 0.85rem',
                borderRadius: '999px',
                border: '1px solid #cce5db',
                background: selectedDept === dept ? '#115951' : '#ffffff',
                color: selectedDept === dept ? '#ffffff' : '#28544f',
                fontSize: '0.82rem',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              {dept === 'ALL' ? `All (${doctors.length})` : dept}
            </button>
          ))}
        </div>

        <div style={{ width: '280px', maxWidth: '100%' }}>
          <input
            type="text"
            placeholder="Search by name, dept, or room..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', padding: '0.55rem 0.95rem', borderRadius: '999px', border: '1.5px solid #c9ded6', fontSize: '0.86rem', outline: 'none' }}
          />
        </div>
      </div>

      {/* Doctor Cards Grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '1.5rem' }}>
        {filteredDoctors.map((doc) => {
          const isOnDuty = doc.status === 'On Duty Today'

          return (
            <article
              key={doc.id}
              style={{
                background: '#ffffff',
                border: '1.5px solid #d5ebe1',
                borderRadius: '18px',
                padding: '1.5rem',
                boxShadow: '0 4px 16px rgba(18, 64, 59, 0.05)',
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                transition: 'all 0.2s ease'
              }}
            >
              <div>
                {/* Card Top */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
                  <div style={{ display: 'flex', gap: '0.8rem', alignItems: 'center' }}>
                    <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: doc.avatarBg || '#e8f4ec', display: 'grid', placeItems: 'center', fontSize: '1.6rem' }}>
                      {doc.icon || '👨‍⚕️'}
                    </div>
                    <div>
                      <h3 style={{ margin: '0 0 0.15rem', fontSize: '1.18rem', color: '#16423e' }}>{doc.name}</h3>
                      <span style={{ fontSize: '0.82rem', color: '#557b77' }}>{doc.designation}</span>
                    </div>
                  </div>

                  {/* 1-Click Duty Status Switch */}
                  <button
                    type="button"
                    onClick={() => handleToggleDuty(doc)}
                    title="Click to toggle On-Duty status"
                    style={{
                      border: 'none',
                      background: isOnDuty ? '#e6f4ea' : '#f1f5f9',
                      color: isOnDuty ? '#137333' : '#64748b',
                      padding: '0.3rem 0.65rem',
                      borderRadius: '999px',
                      fontSize: '0.74rem',
                      fontWeight: '800',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.35rem',
                      transition: 'all 0.15s ease'
                    }}
                  >
                    <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: isOnDuty ? '#137333' : '#94a3b8' }} />
                    {doc.status}
                  </button>
                </div>

                {/* Details List */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.85rem', color: '#274b48', background: '#fbfdfc', padding: '0.8rem 1rem', borderRadius: '12px', border: '1px solid #edf6f2', marginBottom: '1rem' }}>
                  <div>
                    <strong>🎓 Degree:</strong> {doc.qualification}
                  </div>
                  <div>
                    <strong>📋 Reg No:</strong> <code>{doc.registrationNo}</code>
                  </div>
                  <div>
                    <strong>📍 Location:</strong> {doc.room} &bull; <em>{doc.department}</em>
                  </div>
                  <div>
                    <strong>⏰ OPD Hours:</strong> {doc.timings}
                  </div>
                  <div>
                    <strong>🗣️ Languages:</strong> {doc.languages}
                  </div>
                </div>
              </div>

              {/* Card Footer Actions */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: '0.8rem', borderTop: '1px solid #eef5f1' }}>
                <span style={{ fontSize: '0.78rem', color: '#5c807b', fontWeight: '700' }}>
                  ⭐ {doc.experience}
                </span>

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => handleOpenEdit(doc)}
                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem' }}
                  >
                    ✏️ Edit
                  </button>
                  <button
                    type="button"
                    className="button secondary"
                    onClick={() => handleDelete(doc)}
                    style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', color: '#dc2626' }}
                  >
                    🗑️ Delete
                  </button>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      {filteredDoctors.length === 0 && (
        <div style={{ textAlign: 'center', padding: '3.5rem 2rem', background: '#ffffff', borderRadius: '16px', border: '1px dashed #c0ded4', marginTop: '1.5rem' }}>
          <span style={{ fontSize: '2.5rem' }}>👨‍⚕️</span>
          <h3 style={{ margin: '0.8rem 0 0.3rem', color: '#17423e' }}>No doctors found</h3>
          <p style={{ color: '#5c827d', margin: '0 0 1rem' }}>No doctors match your department filter or search keywords.</p>
          <button type="button" className="button primary" onClick={handleOpenAdd}>
            Add First Doctor
          </button>
        </div>
      )}

      {/* Add / Edit Doctor Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '650px', width: '100%', background: '#ffffff', borderRadius: '20px', padding: '2rem 2.2rem', maxHeight: '90vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid #edf6f2', paddingBottom: '1rem' }}>
              <div>
                <span className="eyebrow">{editingId ? 'Edit Doctor Profile' : 'New Medical Officer'}</span>
                <h2 style={{ margin: '0.2rem 0 0', color: '#14433e' }}>{editingId ? 'Update Doctor Details' : 'Add Doctor to Directory'}</h2>
              </div>
              <button type="button" onClick={() => setShowModal(false)} style={{ background: 'transparent', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: '#688c87' }}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.86rem', fontWeight: '700', color: '#274b48' }}>
                  Doctor Full Name *
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Dr. Anjali Sharma"
                    style={{ padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #cfe2d9', outline: 'none' }}
                  />
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.86rem', fontWeight: '700', color: '#274b48' }}>
                  Designation *
                  <input
                    type="text"
                    required
                    value={form.designation}
                    onChange={(e) => setForm({ ...form, designation: e.target.value })}
                    placeholder="e.g. Medical Officer / Pediatrician"
                    style={{ padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #cfe2d9', outline: 'none' }}
                  />
                </label>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.86rem', fontWeight: '700', color: '#274b48' }}>
                  Qualifications (Degrees) *
                  <input
                    type="text"
                    required
                    value={form.qualification}
                    onChange={(e) => setForm({ ...form, qualification: e.target.value })}
                    placeholder="e.g. MBBS, MD (Pediatrics)"
                    style={{ padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #cfe2d9', outline: 'none' }}
                  />
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.86rem', fontWeight: '700', color: '#274b48' }}>
                  Medical Council Reg No *
                  <input
                    type="text"
                    required
                    value={form.registrationNo}
                    onChange={(e) => setForm({ ...form, registrationNo: e.target.value })}
                    placeholder="e.g. MMC-2021/07/4412"
                    style={{ padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #cfe2d9', outline: 'none' }}
                  />
                </label>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.86rem', fontWeight: '700', color: '#274b48' }}>
                  Clinical Department *
                  <select
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    style={{ padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #cfe2d9', outline: 'none', background: '#fff' }}
                  >
                    <option value="General Medicine">General Medicine & Triage</option>
                    <option value="Maternal Care">Maternal & Gynecological (ANC/PNC)</option>
                    <option value="AYUSH">AYUSH & Chronic Wellness</option>
                    <option value="Dental">Dental Clinic OPD</option>
                    <option value="Pediatrics">Pediatrics & Child Care</option>
                    <option value="Diagnostics">Diagnostic Lab & Pathology</option>
                  </select>
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.86rem', fontWeight: '700', color: '#274b48' }}>
                  Consultation Room *
                  <input
                    type="text"
                    required
                    value={form.room}
                    onChange={(e) => setForm({ ...form, room: e.target.value })}
                    placeholder="e.g. OPD Room 05 (1st Floor)"
                    style={{ padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #cfe2d9', outline: 'none' }}
                  />
                </label>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.86rem', fontWeight: '700', color: '#274b48' }}>
                  OPD Shift Timings *
                  <input
                    type="text"
                    required
                    value={form.timings}
                    onChange={(e) => setForm({ ...form, timings: e.target.value })}
                    placeholder="e.g. Mon–Sat: 9:00 AM – 2:00 PM"
                    style={{ padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #cfe2d9', outline: 'none' }}
                  />
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.86rem', fontWeight: '700', color: '#274b48' }}>
                  Duty Status
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    style={{ padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #cfe2d9', outline: 'none', background: '#fff' }}
                  >
                    <option value="On Duty Today">On Duty Today (Active)</option>
                    <option value="Available Today">Available Today</option>
                    <option value="Tue / Thu / Sat">Scheduled Days (Tue/Thu/Sat)</option>
                    <option value="On Leave">On Leave / Off Duty</option>
                  </select>
                </label>
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.86rem', fontWeight: '700', color: '#274b48' }}>
                  Clinical Experience
                  <input
                    type="text"
                    value={form.experience}
                    onChange={(e) => setForm({ ...form, experience: e.target.value })}
                    placeholder="e.g. 7 Years Experience"
                    style={{ padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #cfe2d9', outline: 'none' }}
                  />
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.86rem', fontWeight: '700', color: '#274b48' }}>
                  Languages Spoken
                  <input
                    type="text"
                    value={form.languages}
                    onChange={(e) => setForm({ ...form, languages: e.target.value })}
                    placeholder="e.g. Marathi, Hindi, English"
                    style={{ padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #cfe2d9', outline: 'none' }}
                  />
                </label>
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', marginTop: '1rem', borderTop: '1px solid #edf6f2', paddingTop: '1.2rem' }}>
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="button primary"
                >
                  {editingId ? 'Save Changes' : 'Add Doctor to Directory'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  </div>
)
}
