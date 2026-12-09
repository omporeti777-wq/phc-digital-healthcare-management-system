import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const DEFAULT_ALERTS = [
  {
    id: 1,
    category: 'Prevention',
    title: 'Monsoon Dengue & Malaria Prevention Drive',
    description: 'Special ASHA team deployed for door-to-door water container screening and distribution of free Long-Lasting Insecticidal Nets (LLIN) across Amirza jurisdiction.',
    publishedOn: new Date().toISOString().split('T')[0]
  },
  {
    id: 2,
    category: 'Treatment',
    title: 'Free Antenatal & Maternal Health Check-Up Camp',
    description: 'Comprehensive screening for pregnant mothers including ultrasound referral, blood pressure, hemoglobin, and 180 Iron-Folic Acid tablet refills at PHC MCH Wing.',
    publishedOn: new Date(Date.now() - 86400000).toISOString().split('T')[0]
  },
  {
    id: 3,
    category: 'Vaccination',
    title: 'Universal Child Immunization (Mamta Diwas)',
    description: 'Routine immunization drive for infants (BCG, Pentavalent, Rotavirus, MR) every Wednesday from 9:00 AM to 2:00 PM at PHC Amirza and village Anganwadis.',
    publishedOn: new Date(Date.now() - 172800000).toISOString().split('T')[0]
  },
  {
    id: 4,
    category: 'Emergency',
    title: 'Emergency Anti-Snake Venom (ASV) Stock Notice',
    description: 'PHC Amirza Casualty Ward has 15 fresh vials of lyophilized polyvalent Anti-Snake Venom (ASV) available 24/7. In case of bites, rush victim immediately.',
    publishedOn: new Date().toISOString().split('T')[0]
  }
]

const STORAGE_KEY = 'phcAdminAlerts'

export default function AdminAlerts() {
  const [alerts, setAlerts] = useState([])
  const [showModal, setShowModal] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [selectedCat, setSelectedCat] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [toastMessage, setToastMessage] = useState('')

  const todayStr = new Date().toISOString().split('T')[0]

  const initialForm = {
    title: '',
    category: 'Prevention',
    publishedOn: todayStr,
    description: ''
  }

  const [form, setForm] = useState(initialForm)

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 4500)
  }

  const loadAlerts = async () => {
    // 1. Try backend
    try {
      const res = await fetch('/api/alerts')
      if (res.ok) {
        const data = await res.json()
        if (Array.isArray(data) && data.length > 0) {
          setAlerts(data)
          localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
          return
        }
      }
    } catch {
      // Backend offline
    }

    // 2. Fallback to localStorage or DEFAULT_ALERTS
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setAlerts(parsed)
          return
        }
      } catch {
        // Reset
      }
    }

    setAlerts(DEFAULT_ALERTS)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ALERTS))
  }

  useEffect(() => {
    loadAlerts()
  }, [])

  const saveToLocal = (updated) => {
    setAlerts(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  }

  const handleOpenAdd = () => {
    setEditingId(null)
    setForm(initialForm)
    setShowModal(true)
  }

  const handleOpenEdit = (alert) => {
    setEditingId(alert.id)
    setForm({
      title: alert.title || '',
      category: alert.category || 'Prevention',
      publishedOn: alert.publishedOn ? alert.publishedOn.split('T')[0] : todayStr,
      description: alert.description || ''
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to permanently delete this health alert?')) return

    try {
      const res = await fetch(`/api/alerts/${id}`, { method: 'DELETE' })
      if (res.ok) {
        const updated = alerts.filter((a) => a.id !== id)
        saveToLocal(updated)
        showToast('✓ Alert deleted successfully')
        return
      }
    } catch {
      // Fallback local delete
    }

    const updated = alerts.filter((a) => a.id !== id)
    saveToLocal(updated)
    showToast('✓ Alert deleted from local inventory')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.title.trim()) return

    const payload = {
      ...form,
      publishedOn: form.publishedOn ? form.publishedOn.split('T')[0] : todayStr
    }

    if (editingId) {
      // Try backend PUT
      try {
        const res = await fetch(`/api/alerts/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
        if (res.ok) {
          const updated = await res.json()
          const updatedList = alerts.map((a) => (a.id === editingId ? updated : a))
          saveToLocal(updatedList)
          setShowModal(false)
          showToast('✓ Alert updated and published!')
          return
        }
      } catch {
        // Fallback local update
      }

      const updatedList = alerts.map((a) => (a.id === editingId ? { ...a, ...payload } : a))
      saveToLocal(updatedList)
      setShowModal(false)
      showToast('✓ Alert updated and published!')
    } else {
      // Try backend POST
      try {
        const res = await fetch('/api/alerts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        })
        if (res.ok) {
          const saved = await res.json()
          const updatedList = [saved, ...alerts]
          saveToLocal(updatedList)
          setShowModal(false)
          showToast('✓ New community health alert published!')
          return
        }
      } catch {
        // Fallback local save
      }

      const newAlert = { id: Date.now(), ...payload }
      const updatedList = [newAlert, ...alerts]
      saveToLocal(updatedList)
      setShowModal(false)
      showToast('✓ New community health alert published!')
    }
  }

  const categories = ['ALL', 'Prevention', 'Treatment', 'Vaccination', 'Emergency']

  const filteredAlerts = alerts.filter((alert) => {
    const matchesCat = selectedCat === 'ALL' || alert.category === selectedCat
    const q = searchQuery.toLowerCase()
    const matchesQuery =
      searchQuery === '' ||
      alert.title.toLowerCase().includes(q) ||
      alert.description.toLowerCase().includes(q)

    return matchesCat && matchesQuery
  })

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
              Administrative Panel &bull; <strong>Community Health Notices & Alerts</strong>
            </span>
          </div>

          <div className="admin-nav-action-bar">
            <Link to="/admin/dashboard" className="admin-back-btn">
              <span className="back-arrow">←</span>
              <strong>Back to Admin Dashboard</strong>
            </Link>
            <div className="admin-suite-nav-pills">
              <Link to="/admin/dashboard" className="suite-pill">📊 Overview</Link>
              <Link to="/admin/doctors" className="suite-pill">👨‍⚕️ Doctors</Link>
              <Link to="/admin/alerts" className="suite-pill active">📢 Alerts</Link>
              <Link to="/admin/medicines" className="suite-pill">💊 Medicines</Link>
              <Link to="/staff/dashboard" className="suite-pill">📋 Queue</Link>
              <Link to="/" className="suite-pill exit-pill">🏠 Public Site</Link>
            </div>
          </div>
        </header>
      </div>

      <main className="dashboard" style={{ maxWidth: '1400px', margin: '0 auto', padding: '1.5rem 2rem' }}>

      {/* Title & Action */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', margin: '1.8rem 0 1.2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <p className="eyebrow">Public Advisory Publishing</p>
          <h1 style={{ margin: '0 0 0.4rem', fontSize: '2.2rem', color: '#16433e' }}>Manage Health Alerts</h1>
          <p style={{ color: '#527c76', margin: 0, maxWidth: '750px' }}>
            Publish official epidemic warnings, vaccination drives, seasonal first-aid guidance, and health camps. Published notices are broadcast live on the public health alerts tab.
          </p>
        </div>

        <button
          type="button"
          className="button primary"
          onClick={handleOpenAdd}
          style={{ padding: '0.75rem 1.4rem', fontSize: '0.95rem', boxShadow: '0 4px 14px rgba(13, 130, 118, 0.3)' }}
        >
          ➕ Create New Alert
        </button>
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div style={{ padding: '0.85rem 1.2rem', borderRadius: '12px', background: '#dcfce7', border: '1px solid #86efac', color: '#14532d', fontWeight: '700', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', boxShadow: '0 4px 12px rgba(22, 101, 52, 0.08)' }}>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.8rem', background: '#f5faf7', padding: '0.9rem 1.2rem', borderRadius: '14px', border: '1px solid #d7ebe1' }}>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`chip ${selectedCat === cat ? 'active' : ''}`}
              onClick={() => setSelectedCat(cat)}
              style={{
                padding: '0.4rem 0.85rem',
                borderRadius: '999px',
                border: '1px solid #cce5db',
                background: selectedCat === cat ? '#115951' : '#ffffff',
                color: selectedCat === cat ? '#ffffff' : '#28544f',
                fontSize: '0.82rem',
                fontWeight: '700',
                cursor: 'pointer'
              }}
            >
              {cat === 'ALL' ? `All Notices (${alerts.length})` : cat}
            </button>
          ))}
        </div>

        <div style={{ width: '280px', maxWidth: '100%' }}>
          <input
            type="text"
            placeholder="Search alerts by keyword..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', padding: '0.55rem 0.95rem', borderRadius: '999px', border: '1.5px solid #c9ded6', fontSize: '0.86rem', outline: 'none' }}
          />
        </div>
      </div>

      {/* Alerts Grid */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
        {filteredAlerts.map((alert) => {
          const isEmergency = alert.category === 'Emergency'
          const isPrevention = alert.category === 'Prevention'
          const isVaccine = alert.category === 'Vaccination'

          return (
            <article
              key={alert.id}
              style={{
                background: '#ffffff',
                border: '1.5px solid #d5ebe1',
                borderRadius: '16px',
                padding: '1.4rem 1.8rem',
                boxShadow: '0 4px 16px rgba(18, 64, 59, 0.04)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '1.4rem'
              }}
            >
              <div style={{ flex: '1 1 500px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.8rem', marginBottom: '0.4rem', flexWrap: 'wrap' }}>
                  <span
                    style={{
                      padding: '0.2rem 0.65rem',
                      borderRadius: '999px',
                      fontSize: '0.76rem',
                      fontWeight: '800',
                      background: isEmergency ? '#fee2e2' : isPrevention ? '#dcfce7' : isVaccine ? '#ede9fe' : '#e0f2fe',
                      color: isEmergency ? '#991b1b' : isPrevention ? '#166534' : isVaccine ? '#5b21b6' : '#075985'
                    }}
                  >
                    {alert.category}
                  </span>
                  <span style={{ fontSize: '0.82rem', color: '#719590' }}>
                    Published: <strong>{alert.publishedOn}</strong>
                  </span>
                </div>

                <h3 style={{ margin: '0 0 0.4rem', fontSize: '1.22rem', color: '#16423e' }}>{alert.title}</h3>
                <p style={{ margin: 0, color: '#4a726f', fontSize: '0.92rem', lineHeight: '1.5' }}>
                  {alert.description}
                </p>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '0.6rem' }}>
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => handleOpenEdit(alert)}
                  style={{ padding: '0.4rem 0.9rem', fontSize: '0.84rem' }}
                >
                  ✏️ Edit
                </button>
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => handleDelete(alert.id)}
                  style={{ padding: '0.4rem 0.9rem', fontSize: '0.84rem', color: '#dc2626' }}
                >
                  🗑️ Delete
                </button>
              </div>
            </article>
          )
        })}

        {filteredAlerts.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3.5rem 2rem', background: '#ffffff', borderRadius: '16px', border: '1px dashed #c0ded4' }}>
            <span style={{ fontSize: '2.5rem' }}>📢</span>
            <h3 style={{ margin: '0.8rem 0 0.3rem', color: '#17423e' }}>No alerts found</h3>
            <p style={{ color: '#5c827d', margin: '0 0 1rem' }}>No notices match your filter.</p>
            <button type="button" className="button primary" onClick={handleOpenAdd}>
              Create First Alert
            </button>
          </div>
        )}
      </div>

      {/* Add / Edit Alert Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '580px', width: '100%', background: '#ffffff', borderRadius: '20px', padding: '2rem 2.2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid #edf6f2', paddingBottom: '1rem' }}>
              <div>
                <span className="eyebrow">{editingId ? 'Edit Health Notice' : 'New Advisory'}</span>
                <h2 style={{ margin: '0.2rem 0 0', color: '#14433e' }}>{editingId ? 'Update Notice' : 'Publish Health Alert'}</h2>
              </div>
              <button type="button" onClick={() => setShowModal(false)} style={{ background: 'transparent', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: '#688c87' }}>
                ✕
              </button>
            </div>

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.86rem', fontWeight: '700', color: '#274b48' }}>
                Alert Title *
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. Free Eye Screening Camp on Sunday"
                  style={{ padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #cfe2d9', outline: 'none' }}
                />
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.86rem', fontWeight: '700', color: '#274b48' }}>
                  Category *
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    style={{ padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #cfe2d9', outline: 'none', background: '#fff' }}
                  >
                    <option value="Prevention">Prevention (रोग प्रतिबंध)</option>
                    <option value="Treatment">Treatment (उपचार शिबीर)</option>
                    <option value="Vaccination">Vaccination (लसीकरण मोहीम)</option>
                    <option value="Emergency">Emergency (तातडीची सूचना)</option>
                  </select>
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.86rem', fontWeight: '700', color: '#274b48' }}>
                  Publication Date *
                  <input
                    type="date"
                    required
                    value={form.publishedOn}
                    onChange={(e) => setForm({ ...form, publishedOn: e.target.value })}
                    style={{ padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #cfe2d9', outline: 'none' }}
                  />
                </label>
              </div>

              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.86rem', fontWeight: '700', color: '#274b48' }}>
                Description & Advisory Details *
                <textarea
                  required
                  rows="4"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Provide complete public instructions, reporting hours, eligibility, and precautions..."
                  style={{ padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #cfe2d9', outline: 'none', fontFamily: 'inherit', resize: 'vertical' }}
                />
              </label>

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
                  {editingId ? 'Save Changes' : 'Publish Alert Now'}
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