import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'

const DEFAULT_PHARMACIES = [
  { id: 1, name: 'PHC Central Dispensary', location: 'PHC Amirza Campus' },
  { id: 2, name: 'Jan Aushadhi Kendra', location: 'Bus Stand Chowk' },
  { id: 3, name: 'Village Care Pharmacy', location: 'Main Market Road' },
  { id: 4, name: 'LifeLine Medical Store', location: 'Near Sub-Centre' },
  { id: 5, name: 'Swasthya Pharmacy', location: 'Block Office Road' }
]

const DEFAULT_MEDICINES = [
  {
    id: 1,
    pharmacyId: 1,
    pharmacyName: 'PHC Central Dispensary',
    medicineName: 'Paracetamol Tablets',
    strength: '500 mg (IP)',
    quantity: 240,
    category: 'Analgesic / Antipyretic'
  },
  {
    id: 2,
    pharmacyId: 2,
    pharmacyName: 'Jan Aushadhi Kendra',
    medicineName: 'Oral Rehydration Salts (ORS)',
    strength: '21.8 g Sachet (WHO Formula)',
    quantity: 180,
    category: 'Dehydration / Diarrhea Care'
  },
  {
    id: 3,
    pharmacyId: 3,
    pharmacyName: 'Village Care Pharmacy',
    medicineName: 'Amoxicillin Capsules',
    strength: '500 mg',
    quantity: 85,
    category: 'Essential Antibiotic'
  },
  {
    id: 4,
    pharmacyId: 4,
    pharmacyName: 'LifeLine Medical Store',
    medicineName: 'Cetirizine Hydrochloride',
    strength: '10 mg Tablets',
    quantity: 160,
    category: 'Antihistamine / Allergy Care'
  },
  {
    id: 5,
    pharmacyId: 1,
    pharmacyName: 'PHC Central Dispensary',
    medicineName: 'Human Soluble Insulin',
    strength: '100 IU/ml Vial',
    quantity: 18,
    category: 'Diabetes Care'
  },
  {
    id: 6,
    pharmacyId: 1,
    pharmacyName: 'PHC Central Dispensary',
    medicineName: 'Iron & Folic Acid Tablets',
    strength: '100 mg Iron + 500 mcg FA',
    quantity: 350,
    category: 'Maternal Nutrition'
  },
  {
    id: 7,
    pharmacyId: 5,
    pharmacyName: 'Swasthya Pharmacy',
    medicineName: 'Salbutamol Inhaler',
    strength: '100 mcg / Dose',
    quantity: 22,
    category: 'Respiratory / Asthma'
  },
  {
    id: 8,
    pharmacyId: 1,
    pharmacyName: 'PHC Central Dispensary',
    medicineName: 'Anti-Snake Venom (ASV)',
    strength: 'Polyvalent Lyophilized 10 ml',
    quantity: 15,
    category: 'Critical Emergency ASV'
  }
]

const STORAGE_KEY = 'phcAdminMedicines'

export default function AdminMedicines() {
  const [medicines, setMedicines] = useState([])
  const [pharmacies, setPharmacies] = useState(DEFAULT_PHARMACIES)
  const [filterQuery, setFilterQuery] = useState('')
  const [stockFilter, setStockFilter] = useState('ALL')
  const [showAddModal, setShowAddModal] = useState(false)
  const [toastMessage, setToastMessage] = useState('')

  const [form, setForm] = useState({
    pharmacyId: 1,
    medicineName: '',
    strength: '',
    quantity: 100,
    category: 'General Care'
  })

  const showToast = (msg) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(''), 4500)
  }

  const loadData = async () => {
    // 1. Try backend
    try {
      const [medRes, pharmRes] = await Promise.all([
        fetch('/api/admin/medicines'),
        fetch('/api/admin/pharmacies')
      ])

      let loadedMed = false
      if (medRes.ok) {
        const medData = await medRes.json()
        if (Array.isArray(medData) && medData.length > 0) {
          setMedicines(medData)
          localStorage.setItem(STORAGE_KEY, JSON.stringify(medData))
          loadedMed = true
        }
      }

      if (pharmRes.ok) {
        const pharmData = await pharmRes.json()
        if (Array.isArray(pharmData) && pharmData.length > 0) {
          setPharmacies(pharmData)
        }
      }

      if (loadedMed) return
    } catch {
      // Backend offline, fallback to local
    }

    // 2. Fallback to localStorage or DEFAULT_MEDICINES
    const saved = localStorage.getItem(STORAGE_KEY)
    if (saved) {
      try {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          setMedicines(parsed)
          return
        }
      } catch {
        // Parse error, reset
      }
    }

    setMedicines(DEFAULT_MEDICINES)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_MEDICINES))
  }

  useEffect(() => {
    loadData()
  }, [])

  const saveToLocal = (updated) => {
    setMedicines(updated)
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated))
  }

  const handleAdjustQuantity = async (id, delta) => {
    const target = medicines.find((m) => m.id === id)
    if (!target) return

    const newQty = Math.max(0, target.quantity + delta)

    // Try backend
    try {
      const res = await fetch(`/api/admin/medicines/${id}/quantity`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ delta })
      })
      if (res.ok) {
        const updated = await res.json()
        const updatedList = medicines.map((m) => (m.id === id ? { ...m, ...updated, quantity: newQty } : m))
        saveToLocal(updatedList)
        showToast(`✓ Stock for "${target.medicineName}" updated to ${newQty} units`)
        return
      }
    } catch {
      // Fallback local update
    }

    const updatedList = medicines.map((m) => (m.id === id ? { ...m, quantity: newQty } : m))
    saveToLocal(updatedList)
    showToast(`✓ Stock for "${target.medicineName}" updated to ${newQty} units (${delta > 0 ? '+10' : '-10'})`)
  }

  const handleDelete = async (id) => {
    const target = medicines.find((m) => m.id === id)
    if (!window.confirm(`Delete "${target?.medicineName || 'this medicine'}" from inventory?`)) return

    try {
      const res = await fetch(`/api/admin/medicines/${id}`, { method: 'DELETE' })
      if (res.ok) {
        const updated = medicines.filter((m) => m.id !== id)
        saveToLocal(updated)
        showToast(`✓ Deleted "${target?.medicineName}" from inventory`)
        return
      }
    } catch {
      // Fallback local delete
    }

    const updated = medicines.filter((m) => m.id !== id)
    saveToLocal(updated)
    showToast(`✓ Deleted "${target?.medicineName}" from inventory`)
  }

  const handleAddSubmit = async (e) => {
    e.preventDefault()
    if (!form.medicineName.trim()) return

    const selectedPharm = pharmacies.find((p) => Number(p.id) === Number(form.pharmacyId)) || pharmacies[0]

    const newEntry = {
      id: Date.now(),
      pharmacyId: Number(form.pharmacyId),
      pharmacyName: selectedPharm.name,
      medicineName: form.medicineName.trim(),
      strength: form.strength.trim(),
      quantity: Number(form.quantity),
      category: form.category
    }

    try {
      const res = await fetch('/api/admin/medicines', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          pharmacyId: Number(form.pharmacyId),
          medicineName: form.medicineName,
          strength: form.strength,
          quantity: Number(form.quantity)
        })
      })

      if (res.ok) {
        const saved = await res.json()
        const updated = [{ ...newEntry, ...saved }, ...medicines]
        saveToLocal(updated)
        setShowAddModal(false)
        showToast(`✓ Added "${form.medicineName}" to ${selectedPharm.name}`)
        setForm({ pharmacyId: 1, medicineName: '', strength: '', quantity: 100, category: 'General Care' })
        return
      }
    } catch {
      // Fallback local save
    }

    const updated = [newEntry, ...medicines]
    saveToLocal(updated)
    setShowAddModal(false)
    showToast(`✓ Added "${form.medicineName}" to ${selectedPharm.name}`)
    setForm({ pharmacyId: 1, medicineName: '', strength: '', quantity: 100, category: 'General Care' })
  }

  const filtered = medicines.filter((med) => {
    const q = filterQuery.toLowerCase()
    const matchesQuery =
      filterQuery === '' ||
      (med.medicineName && med.medicineName.toLowerCase().includes(q)) ||
      (med.pharmacyName && med.pharmacyName.toLowerCase().includes(q)) ||
      (med.category && med.category.toLowerCase().includes(q))

    const matchesStock =
      stockFilter === 'ALL' ||
      (stockFilter === 'LOW' && med.quantity > 0 && med.quantity <= 25) ||
      (stockFilter === 'OUT' && med.quantity === 0) ||
      (stockFilter === 'AVAILABLE' && med.quantity > 25)

    return matchesQuery && matchesStock
  })

  const lowStockCount = medicines.filter((m) => m.quantity > 0 && m.quantity <= 25).length
  const totalUnits = medicines.reduce((sum, m) => sum + (m.quantity || 0), 0)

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
              Administrative Panel &bull; <strong>Medicine Stock & Inventory Control</strong>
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
              <Link to="/admin/alerts" className="suite-pill">📢 Alerts</Link>
              <Link to="/admin/medicines" className="suite-pill active">💊 Medicines</Link>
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
          <p className="eyebrow">Inventory Control</p>
          <h1 style={{ margin: '0 0 0.4rem', fontSize: '2.2rem', color: '#16433e' }}>Manage Medicine Stock</h1>
          <p style={{ color: '#527c76', margin: 0, maxWidth: '750px' }}>
            Monitor real-time inventory across the central PHC dispensary and 5 participating network pharmacies. Instantly adjust units or add newly received medical consignments.
          </p>
        </div>

        <button
          type="button"
          className="button primary"
          onClick={() => setShowAddModal(true)}
          style={{ padding: '0.75rem 1.4rem', fontSize: '0.95rem', boxShadow: '0 4px 14px rgba(13, 130, 118, 0.3)' }}
        >
          ➕ Add New Medicine Stock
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
          <span style={{ fontSize: '0.78rem', fontWeight: '700', color: '#5b807b', textTransform: 'uppercase' }}>Tracked Medicine Listings</span>
          <h2 style={{ fontSize: '2.1rem', margin: '0.3rem 0 0', color: '#115951' }}>{medicines.length}</h2>
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #d7ebe1', borderLeft: '4px solid #0284c7', padding: '1.2rem 1.4rem', borderRadius: '14px', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: '700', color: '#5b807b', textTransform: 'uppercase' }}>Total Available Units</span>
          <h2 style={{ fontSize: '2.1rem', margin: '0.3rem 0 0', color: '#0284c7' }}>{totalUnits}</h2>
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #d7ebe1', borderLeft: '4px solid #e6634e', padding: '1.2rem 1.4rem', borderRadius: '14px', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: '700', color: '#5b807b', textTransform: 'uppercase' }}>Low Stock Warnings</span>
          <h2 style={{ fontSize: '2.1rem', margin: '0.3rem 0 0', color: '#e6634e' }}>{lowStockCount}</h2>
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #d7ebe1', borderLeft: '4px solid #4f46e5', padding: '1.2rem 1.4rem', borderRadius: '14px', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.78rem', fontWeight: '700', color: '#5b807b', textTransform: 'uppercase' }}>Connected Network</span>
          <h2 style={{ fontSize: '1.2rem', margin: '0.5rem 0 0', color: '#4f46e5', fontWeight: '800' }}>5 Pharmacies</h2>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.8rem', background: '#f5faf7', padding: '0.9rem 1.2rem', borderRadius: '14px', border: '1px solid #d7ebe1' }}>
        <div style={{ display: 'flex', gap: '0.4rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`chip ${stockFilter === 'ALL' ? 'active' : ''}`}
            onClick={() => setStockFilter('ALL')}
            style={{
              padding: '0.4rem 0.85rem',
              borderRadius: '999px',
              border: '1px solid #cce5db',
              background: stockFilter === 'ALL' ? '#115951' : '#ffffff',
              color: stockFilter === 'ALL' ? '#ffffff' : '#28544f',
              fontSize: '0.82rem',
              fontWeight: '700',
              cursor: 'pointer'
            }}
          >
            All Medicines ({medicines.length})
          </button>
          <button
            type="button"
            className={`chip ${stockFilter === 'AVAILABLE' ? 'active' : ''}`}
            onClick={() => setStockFilter('AVAILABLE')}
            style={{
              padding: '0.4rem 0.85rem',
              borderRadius: '999px',
              border: '1px solid #cce5db',
              background: stockFilter === 'AVAILABLE' ? '#115951' : '#ffffff',
              color: stockFilter === 'AVAILABLE' ? '#ffffff' : '#28544f',
              fontSize: '0.82rem',
              fontWeight: '700',
              cursor: 'pointer'
            }}
          >
            ✓ Well Stocked
          </button>
          <button
            type="button"
            className={`chip ${stockFilter === 'LOW' ? 'active' : ''}`}
            onClick={() => setStockFilter('LOW')}
            style={{
              padding: '0.4rem 0.85rem',
              borderRadius: '999px',
              border: '1px solid #cce5db',
              background: stockFilter === 'LOW' ? '#115951' : '#ffffff',
              color: stockFilter === 'LOW' ? '#ffffff' : '#28544f',
              fontSize: '0.82rem',
              fontWeight: '700',
              cursor: 'pointer'
            }}
          >
            ⚠️ Low Stock ({lowStockCount})
          </button>
        </div>

        <div style={{ width: '280px', maxWidth: '100%' }}>
          <input
            type="text"
            placeholder="Search medicine or pharmacy..."
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            style={{ width: '100%', padding: '0.55rem 0.95rem', borderRadius: '999px', border: '1.5px solid #c9ded6', fontSize: '0.86rem', outline: 'none' }}
          />
        </div>
      </div>

      {/* Inventory Table */}
      <div style={{ background: '#ffffff', border: '1px solid #d7ebe1', borderRadius: '18px', overflowX: 'auto', boxShadow: '0 4px 20px rgba(18, 64, 59, 0.04)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', minWidth: '750px', fontSize: '0.88rem' }}>
          <thead>
            <tr style={{ background: '#f4faf7', borderBottom: '2px solid #e1f0e8', color: '#16433e' }}>
              <th style={{ padding: '1rem 1.2rem', fontWeight: '800' }}>Medicine & Strength</th>
              <th style={{ padding: '1rem 1.2rem', fontWeight: '800' }}>Pharmacy Location</th>
              <th style={{ padding: '1rem 1.2rem', fontWeight: '800' }}>Stock Status</th>
              <th style={{ padding: '1rem 1.2rem', fontWeight: '800', textAlign: 'center' }}>Available Units</th>
              <th style={{ padding: '1rem 1.2rem', fontWeight: '800', textAlign: 'center' }}>Quick Adjust</th>
              <th style={{ padding: '1rem 1.2rem', fontWeight: '800', textAlign: 'right' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((item) => {
              const isLow = item.quantity > 0 && item.quantity <= 25
              const isOut = item.quantity === 0

              return (
                <tr key={item.id} style={{ borderBottom: '1px solid #edf6f2', transition: 'background 0.15s ease' }}>
                  <td style={{ padding: '1.1rem 1.2rem' }}>
                    <strong style={{ color: '#16423e', fontSize: '0.94rem', display: 'block' }}>{item.medicineName}</strong>
                    <span style={{ fontSize: '0.8rem', color: '#557b77' }}>{item.strength}</span>
                  </td>

                  <td style={{ padding: '1.1rem 1.2rem' }}>
                    <span style={{ color: '#274b48', fontWeight: '600' }}>{item.pharmacyName}</span>
                    <small style={{ display: 'block', color: '#799a96', fontSize: '0.78rem' }}>{item.category}</small>
                  </td>

                  <td style={{ padding: '1.1rem 1.2rem' }}>
                    <span
                      style={{
                        padding: '0.25rem 0.65rem',
                        borderRadius: '999px',
                        fontSize: '0.76rem',
                        fontWeight: '800',
                        background: isOut ? '#fee2e2' : isLow ? '#fef3c7' : '#dcfce7',
                        color: isOut ? '#991b1b' : isLow ? '#b45309' : '#15803d'
                      }}
                    >
                      {isOut ? '✕ Out of Stock' : isLow ? '⚠️ Low Stock' : '✓ Available'}
                    </span>
                  </td>

                  <td style={{ padding: '1.1rem 1.2rem', textAlign: 'center' }}>
                    <strong style={{ fontSize: '1.25rem', color: isOut ? '#dc2626' : '#16423e' }}>
                      {item.quantity}
                    </strong>
                    <small style={{ display: 'block', fontSize: '0.72rem', color: '#799a96' }}>units</small>
                  </td>

                  <td style={{ padding: '1.1rem 1.2rem', textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', gap: '0.4rem' }}>
                      <button
                        type="button"
                        onClick={() => handleAdjustQuantity(item.id, -10)}
                        style={{ border: '1px solid #d5ebe1', background: '#f8fcfa', color: '#dc2626', width: '34px', height: '34px', borderRadius: '8px', fontWeight: '800', cursor: 'pointer', fontSize: '0.85rem' }}
                        title="Reduce by 10 units"
                      >
                        -10
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdjustQuantity(item.id, 10)}
                        style={{ border: '1px solid #d5ebe1', background: '#f8fcfa', color: '#16a34a', width: '34px', height: '34px', borderRadius: '8px', fontWeight: '800', cursor: 'pointer', fontSize: '0.85rem' }}
                        title="Add 10 units"
                      >
                        +10
                      </button>
                    </div>
                  </td>

                  <td style={{ padding: '1.1rem 1.2rem', textAlign: 'right' }}>
                    <button
                      type="button"
                      className="button secondary"
                      onClick={() => handleDelete(item.id)}
                      style={{ padding: '0.35rem 0.75rem', fontSize: '0.8rem', color: '#dc2626' }}
                    >
                      🗑️ Delete
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3.5rem 2rem' }}>
            <span style={{ fontSize: '2.5rem' }}>💊</span>
            <h3 style={{ margin: '0.8rem 0 0.3rem', color: '#17423e' }}>No medicines found</h3>
            <p style={{ color: '#5c827d', margin: 0 }}>Try changing your stock filter or search query.</p>
          </div>
        )}
      </div>

      {/* Add Medicine Modal */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '560px', width: '100%', background: '#ffffff', borderRadius: '20px', padding: '2rem 2.2rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem', borderBottom: '1px solid #edf6f2', paddingBottom: '1rem' }}>
              <div>
                <span className="eyebrow">Inventory Addition</span>
                <h2 style={{ margin: '0.2rem 0 0', color: '#14433e' }}>Add New Medicine Stock</h2>
              </div>
              <button type="button" onClick={() => setShowAddModal(false)} style={{ background: 'transparent', border: 'none', fontSize: '1.4rem', cursor: 'pointer', color: '#688c87' }}>
                ✕
              </button>
            </div>

            <form onSubmit={handleAddSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.86rem', fontWeight: '700', color: '#274b48' }}>
                Pharmacy Location *
                <select
                  value={form.pharmacyId}
                  onChange={(e) => setForm({ ...form, pharmacyId: Number(e.target.value) })}
                  style={{ padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #cfe2d9', outline: 'none', background: '#fff' }}
                >
                  {pharmacies.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name} ({p.location})
                    </option>
                  ))}
                </select>
              </label>

              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.86rem', fontWeight: '700', color: '#274b48' }}>
                Medicine Name *
                <input
                  type="text"
                  required
                  value={form.medicineName}
                  onChange={(e) => setForm({ ...form, medicineName: e.target.value })}
                  placeholder="e.g. Ciprofloxacin Tablets"
                  style={{ padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #cfe2d9', outline: 'none' }}
                />
              </label>

              <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '1rem' }}>
                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.86rem', fontWeight: '700', color: '#274b48' }}>
                  Strength & Formulation *
                  <input
                    type="text"
                    required
                    value={form.strength}
                    onChange={(e) => setForm({ ...form, strength: e.target.value })}
                    placeholder="e.g. 500 mg (IP)"
                    style={{ padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #cfe2d9', outline: 'none' }}
                  />
                </label>

                <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.86rem', fontWeight: '700', color: '#274b48' }}>
                  Initial Quantity *
                  <input
                    type="number"
                    required
                    min="1"
                    value={form.quantity}
                    onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                    style={{ padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #cfe2d9', outline: 'none' }}
                  />
                </label>
              </div>

              <label style={{ display: 'flex', flexDirection: 'column', gap: '0.3rem', fontSize: '0.86rem', fontWeight: '700', color: '#274b48' }}>
                Clinical Category
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  style={{ padding: '0.65rem 0.9rem', borderRadius: '8px', border: '1.5px solid #cfe2d9', outline: 'none', background: '#fff' }}
                >
                  <option value="Essential Antibiotic">Essential Antibiotic</option>
                  <option value="Analgesic / Antipyretic">Analgesic / Pain & Fever</option>
                  <option value="Dehydration / Diarrhea Care">Dehydration / ORS</option>
                  <option value="Diabetes Care">Diabetes Care</option>
                  <option value="Maternal Nutrition">Maternal Nutrition / Iron</option>
                  <option value="Critical Emergency ASV">Critical Emergency / ASV</option>
                  <option value="Respiratory / Asthma">Respiratory / Inhaler</option>
                  <option value="Antihistamine / Allergy Care">Antihistamine / Allergy</option>
                  <option value="General Care">General Care</option>
                </select>
              </label>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.8rem', marginTop: '1rem', borderTop: '1px solid #edf6f2', paddingTop: '1.2rem' }}>
                <button
                  type="button"
                  className="button secondary"
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="button primary"
                >
                  Add Medicine to Stock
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
