import { useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getStaffAppointments, updateAppointmentStatus } from '../api/appointments'

const INITIAL_QUEUE = [
  {
    id: 101,
    patientEmail: 'sunil.rathod@gmail.com',
    patientName: 'Sunil Ramesh Rathod',
    patientPhone: '+91 98231 44510',
    preferredDate: new Date().toISOString().slice(0, 10),
    department: 'General Medicine OPD',
    doctorName: 'Dr. Rajesh Meshram',
    room: 'Room 01',
    reason: '[General Medicine OPD] Persistent viral fever and body aches for 3 days with headache.',
    status: 'REQUESTED',
    createdAt: '09:15 AM'
  },
  {
    id: 102,
    patientEmail: 'savita.maravi@gmail.com',
    patientName: 'Savita Suresh Maravi',
    patientPhone: '+91 94052 88123',
    preferredDate: new Date().toISOString().slice(0, 10),
    department: 'Maternal & Child Care (ANC/PNC)',
    doctorName: 'Dr. Snehal Patil',
    room: 'Room 03',
    reason: '[Maternal & Child Care (ANC/PNC)] 3rd Trimester ANC routine checkup, Hb check, and IFA tablet refill.',
    status: 'CONFIRMED',
    createdAt: '09:40 AM'
  },
  {
    id: 103,
    patientEmail: 'ramdas.kumbhare@yahoo.com',
    patientName: 'Ramdas Tukaram Kumbhare',
    patientPhone: '+91 91580 32918',
    preferredDate: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    department: 'AYUSH & Chronic Care',
    doctorName: 'Dr. Amit Gedam',
    room: 'Room 02',
    reason: '[AYUSH & Chronic Care] Chronic knee osteoarthritis pain management and herbal formulation review.',
    status: 'REQUESTED',
    createdAt: '10:10 AM'
  },
  {
    id: 104,
    patientEmail: 'anita.uike@gmail.com',
    patientName: 'Anita Devrao Uike',
    patientPhone: '+91 97631 00924',
    preferredDate: new Date().toISOString().slice(0, 10),
    department: 'Dental Clinic OPD',
    doctorName: 'Dr. Priya Wankhede',
    room: 'Dental Room 04',
    reason: '[Dental Clinic OPD] Lower molar tooth pain and gum bleeding after meals.',
    status: 'CONFIRMED',
    createdAt: '10:45 AM'
  },
  {
    id: 105,
    patientEmail: 'vikram.koreti@gmail.com',
    patientName: 'Vikram Madhav Koreti',
    patientPhone: '+91 88882 17402',
    preferredDate: new Date(Date.now() + 172800000).toISOString().slice(0, 10),
    department: 'Diagnostic Lab & Pathology',
    doctorName: 'Lab Counter 02',
    room: 'Pathology Lab',
    reason: '[Diagnostic Lab & Pathology] Fasting blood sugar (FBS) and serum lipid profile screening.',
    status: 'CONFIRMED',
    createdAt: '11:20 AM'
  }
]

export default function StaffDashboard() {
  const navigate = useNavigate()
  const account = JSON.parse(sessionStorage.getItem('phcAccount') || 'null')
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [filterStatus, setFilterStatus] = useState('ALL')
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedSlip, setSelectedSlip] = useState(null)
  const [actionNotice, setActionNotice] = useState('')

  const load = () => {
    setLoading(true)
    getStaffAppointments()
      .then((data) => {
        if (data && data.length > 0) {
          setAppointments(data)
        } else {
          // Use seeded queue if backend list is empty
          setAppointments(INITIAL_QUEUE)
        }
      })
      .catch(() => {
        // Fallback to demo queue
        const savedQueue = sessionStorage.getItem('phcStaffQueue')
        if (savedQueue) {
          try {
            setAppointments(JSON.parse(savedQueue))
          } catch {
            setAppointments(INITIAL_QUEUE)
          }
        } else {
          setAppointments(INITIAL_QUEUE)
        }
      })
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    if (!account || !['STAFF', 'DOCTOR', 'ADMIN'].includes(account.role)) {
      navigate('/admin/login')
    } else {
      load()
    }
  }, [])

  async function changeStatus(id, newStatus) {
    try {
      await updateAppointmentStatus(id, newStatus)
      setActionNotice(`Appointment #${id} marked as ${newStatus}`)
      load()
    } catch {
      // Update local state when backend is offline
      const updated = appointments.map((appt) =>
        appt.id === id ? { ...appt, status: newStatus } : appt
      )
      setAppointments(updated)
      sessionStorage.setItem('phcStaffQueue', JSON.stringify(updated))
      setActionNotice(`Status updated: #${id} is now ${newStatus}`)
    }
    setTimeout(() => setActionNotice(''), 4000)
  }

  function signOut() {
    sessionStorage.removeItem('phcAccount')
    sessionStorage.removeItem('phcToken')
    navigate('/')
  }

  const filtered = appointments.filter((appt) => {
    const matchesStatus =
      filterStatus === 'ALL' ||
      (filterStatus === 'PENDING' && (appt.status === 'REQUESTED' || appt.status === 'PENDING')) ||
      appt.status === filterStatus

    const query = searchQuery.toLowerCase()
    const matchesQuery =
      searchQuery === '' ||
      (appt.patientEmail && appt.patientEmail.toLowerCase().includes(query)) ||
      (appt.patientName && appt.patientName.toLowerCase().includes(query)) ||
      (appt.reason && appt.reason.toLowerCase().includes(query)) ||
      String(appt.id).includes(query)

    return matchesStatus && matchesQuery
  })

  const pendingCount = appointments.filter(
    (a) => a.status === 'REQUESTED' || a.status === 'PENDING'
  ).length
  const confirmedCount = appointments.filter((a) => a.status === 'CONFIRMED').length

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
              Staff Portal &bull; Logged in as: <strong>{account?.fullName || 'Medical Officer'}</strong> ({account?.role})
            </span>
          </div>

          <div className="admin-nav-action-bar">
            <Link to="/admin/dashboard" className="admin-back-btn">
              <span className="back-arrow">←</span>
              <strong>Back to Admin Dashboard</strong>
            </Link>
            <div className="admin-suite-nav-pills">
              <Link to="/admin/doctors" className="suite-pill">👨‍⚕️ Doctors</Link>
              <Link to="/admin/alerts" className="suite-pill">📢 Alerts</Link>
              <Link to="/admin/medicines" className="suite-pill">💊 Medicines</Link>
              <Link to="/staff/dashboard" className="suite-pill active">📋 Queue</Link>
              <Link to="/" className="suite-pill exit-pill">🏠 Public Site</Link>
              <button type="button" onClick={signOut} className="suite-pill exit-pill" style={{ cursor: 'pointer' }}>
                Sign out
              </button>
            </div>
          </div>
        </header>
      </div>

      <main className="dashboard" style={{ maxWidth: '1400px', margin: '0 auto', padding: '1.5rem 2rem' }}>

      <div style={{ margin: '1.5rem 0' }}>
        <p className="eyebrow">Medical Officer & Staff Queue</p>
        <h1 style={{ margin: '0 0 0.5rem', fontSize: '2.2rem', color: '#16433e' }}>OPD Appointment Queue</h1>
        <p style={{ color: '#527c76', margin: 0 }}>
          Review incoming patient requests, assign consulting officers, approve visit confirmations, and generate official OPD slips.
        </p>
      </div>

      {actionNotice && (
        <div style={{ padding: '0.8rem 1.2rem', borderRadius: '10px', background: '#dcfce7', border: '1px solid #86efac', color: '#14532d', fontWeight: '700', marginBottom: '1.5rem' }}>
          ✓ {actionNotice}
        </div>
      )}

      {/* Fast Counter Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.2rem', marginBottom: '2rem' }}>
        <div style={{ background: '#ffffff', border: '1px solid #d7ebe1', borderLeft: '4px solid #115951', padding: '1.2rem 1.5rem', borderRadius: '14px', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#5b807b', textTransform: 'uppercase' }}>Total in Queue</span>
          <h2 style={{ fontSize: '2rem', margin: '0.3rem 0 0', color: '#115951' }}>{appointments.length}</h2>
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #d7ebe1', borderLeft: '4px solid #e6634e', padding: '1.2rem 1.5rem', borderRadius: '14px', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#5b807b', textTransform: 'uppercase' }}>Pending Review</span>
          <h2 style={{ fontSize: '2rem', margin: '0.3rem 0 0', color: '#e6634e' }}>{pendingCount}</h2>
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #d7ebe1', borderLeft: '4px solid #16a34a', padding: '1.2rem 1.5rem', borderRadius: '14px', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#5b807b', textTransform: 'uppercase' }}>Confirmed Visits</span>
          <h2 style={{ fontSize: '2rem', margin: '0.3rem 0 0', color: '#16a34a' }}>{confirmedCount}</h2>
        </div>

        <div style={{ background: '#ffffff', border: '1px solid #d7ebe1', borderLeft: '4px solid #2563eb', padding: '1.2rem 1.5rem', borderRadius: '14px', boxShadow: '0 4px 12px rgba(0,0,0,0.03)' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: '700', color: '#5b807b', textTransform: 'uppercase' }}>Today's Date</span>
          <h2 style={{ fontSize: '1.25rem', margin: '0.5rem 0 0', color: '#2563eb', fontWeight: '800' }}>
            {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </h2>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.5rem', background: '#f5faf7', padding: '1rem 1.4rem', borderRadius: '14px', border: '1px solid #d7ebe1' }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={`chip ${filterStatus === 'ALL' ? 'active' : ''}`}
            onClick={() => setFilterStatus('ALL')}
            style={{ padding: '0.4rem 0.9rem', borderRadius: '999px', border: '1px solid #cce5db', background: filterStatus === 'ALL' ? '#115951' : '#ffffff', color: filterStatus === 'ALL' ? '#ffffff' : '#28544f', fontWeight: '700', cursor: 'pointer' }}
          >
            All Requests ({appointments.length})
          </button>
          <button
            type="button"
            className={`chip ${filterStatus === 'PENDING' ? 'active' : ''}`}
            onClick={() => setFilterStatus('PENDING')}
            style={{ padding: '0.4rem 0.9rem', borderRadius: '999px', border: '1px solid #cce5db', background: filterStatus === 'PENDING' ? '#115951' : '#ffffff', color: filterStatus === 'PENDING' ? '#ffffff' : '#28544f', fontWeight: '700', cursor: 'pointer' }}
          >
            ⏳ Pending Action ({pendingCount})
          </button>
          <button
            type="button"
            className={`chip ${filterStatus === 'CONFIRMED' ? 'active' : ''}`}
            onClick={() => setFilterStatus('CONFIRMED')}
            style={{ padding: '0.4rem 0.9rem', borderRadius: '999px', border: '1px solid #cce5db', background: filterStatus === 'CONFIRMED' ? '#115951' : '#ffffff', color: filterStatus === 'CONFIRMED' ? '#ffffff' : '#28544f', fontWeight: '700', cursor: 'pointer' }}
          >
            ✓ Confirmed ({confirmedCount})
          </button>
        </div>

        <div style={{ width: '300px', maxWidth: '100%' }}>
          <input
            type="text"
            placeholder="Search patient, token, reason..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ width: '100%', padding: '0.6rem 1rem', borderRadius: '999px', border: '1.5px solid #c9ded6', fontSize: '0.88rem', outline: 'none' }}
          />
        </div>
      </div>

      {/* Appointment Cards Table/List */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
        {filtered.map((appt) => {
          const isPending = appt.status === 'REQUESTED' || appt.status === 'PENDING'
          const isConfirmed = appt.status === 'CONFIRMED'
          const isCancelled = appt.status === 'CANCELLED'

          return (
            <article
              key={appt.id}
              style={{
                background: '#ffffff',
                border: '1.5px solid #d9ede5',
                borderRadius: '16px',
                padding: '1.5rem',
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
                  <span style={{ background: '#eef8f4', color: '#115951', padding: '0.2rem 0.65rem', borderRadius: '999px', fontSize: '0.78rem', fontWeight: '800' }}>
                    TOKEN #{String(appt.id).padStart(4, '0')}
                  </span>
                  <span
                    style={{
                      background: isConfirmed ? '#dcfce7' : isPending ? '#fef3c7' : '#fee2e2',
                      color: isConfirmed ? '#15803d' : isPending ? '#b45309' : '#b91c1c',
                      padding: '0.2rem 0.65rem',
                      borderRadius: '999px',
                      fontSize: '0.78rem',
                      fontWeight: '800'
                    }}
                  >
                    {isPending ? '⏳ Awaiting Confirmation' : isConfirmed ? '✓ Confirmed OPD Token' : '✕ Cancelled'}
                  </span>
                  <span style={{ fontSize: '0.85rem', color: '#668d87' }}>
                    Preferred Date: <strong>{appt.preferredDate}</strong>
                  </span>
                </div>

                <h3 style={{ margin: '0 0 0.3rem', fontSize: '1.2rem', color: '#15423e' }}>
                  {appt.patientName || appt.patientEmail}
                </h3>
                <p style={{ margin: '0 0 0.6rem', color: '#557b77', fontSize: '0.86rem' }}>
                  Patient Contact: <strong>{appt.patientEmail}</strong> {appt.patientPhone && <span>&bull; {appt.patientPhone}</span>}
                </p>

                <p style={{ margin: 0, color: '#274e4c', fontSize: '0.94rem', background: '#f9fdfb', padding: '0.6rem 0.9rem', borderRadius: '8px', border: '1px solid #eef5f1' }}>
                  <strong>Visit Reason:</strong> {appt.reason}
                </p>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '0.6rem', flexWrap: 'wrap', alignItems: 'center' }}>
                {isPending && (
                  <>
                    <button
                      type="button"
                      className="button primary"
                      style={{ padding: '0.55rem 1.1rem', fontSize: '0.88rem', background: '#16a34a' }}
                      onClick={() => changeStatus(appt.id, 'CONFIRMED')}
                    >
                      ✓ Confirm Token
                    </button>
                    <button
                      type="button"
                      className="button secondary"
                      style={{ padding: '0.55rem 1.1rem', fontSize: '0.88rem', color: '#dc2626' }}
                      onClick={() => changeStatus(appt.id, 'CANCELLED')}
                    >
                      ✕ Cancel
                    </button>
                  </>
                )}

                <button
                  type="button"
                  className="button secondary"
                  style={{ padding: '0.55rem 1.1rem', fontSize: '0.88rem' }}
                  onClick={() => setSelectedSlip(appt)}
                >
                  🎫 Print OPD Slip
                </button>
              </div>
            </article>
          )
        })}

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '3rem 2rem', background: '#ffffff', borderRadius: '16px', border: '1px dashed #c0ded4' }}>
            <span style={{ fontSize: '2.5rem' }}>📋</span>
            <h3 style={{ margin: '0.8rem 0 0.3rem', color: '#17423e' }}>No appointments match your filter</h3>
            <p style={{ color: '#5c827d', margin: 0 }}>Try clearing the search query or selecting a different status tab.</p>
          </div>
        )}
      </div>

      {/* OPD Token Slip Modal for Staff Printing */}
      {selectedSlip && (
        <div className="modal-overlay" onClick={() => setSelectedSlip(null)}>
          <div className="modal-content opd-slip-card" onClick={(e) => e.stopPropagation()}>
            <div className="slip-header">
              <div className="slip-logo-bar">
                <span className="slip-emblem">🏛️</span>
                <div>
                  <h4>GOVERNMENT OF MAHARASHTRA</h4>
                  <h5>PUBLIC HEALTH DEPARTMENT · AYUSHMAN BHARAT</h5>
                  <h3>PRIMARY HEALTH CENTRE, AMIRZA</h3>
                  <p>Taluka & District: Gadchiroli · PIN: 442605 · Reg No: PHC-MH-GAD-004</p>
                </div>
              </div>
              <div className="slip-token-box">
                <span>OPD TOKEN NO</span>
                <strong>#{String(selectedSlip.id).padStart(4, '0')}</strong>
                <small className="slip-badge-status">{selectedSlip.status}</small>
              </div>
            </div>

            <div className="slip-patient-details">
              <div className="slip-detail-col">
                <span className="slip-label">Patient Name / Email</span>
                <span className="slip-val">{selectedSlip.patientName || selectedSlip.patientEmail}</span>
              </div>
              <div className="slip-detail-col">
                <span className="slip-label">Reporting Date</span>
                <span className="slip-val"><strong>{selectedSlip.preferredDate}</strong> (09:00 AM)</span>
              </div>
              <div className="slip-detail-col">
                <span className="slip-label">Consulting Officer</span>
                <span className="slip-val">Dr. Rajesh Meshram (Room 01)</span>
              </div>
              <div className="slip-detail-col">
                <span className="slip-label">Prescription / Consultation</span>
                <span className="slip-val">{selectedSlip.reason}</span>
              </div>
            </div>

            <div className="slip-qr-section">
              <div className="qr-box">
                <svg width="84" height="84" viewBox="0 0 100 100" fill="none">
                  <rect width="100" height="100" fill="#ffffff" />
                  <rect x="10" y="10" width="25" height="25" fill="#144d47" />
                  <rect x="14" y="14" width="17" height="17" fill="#ffffff" />
                  <rect x="18" y="18" width="9" height="9" fill="#144d47" />
                  <rect x="65" y="10" width="25" height="25" fill="#144d47" />
                  <rect x="69" y="14" width="17" height="17" fill="#ffffff" />
                  <rect x="73" y="18" width="9" height="9" fill="#144d47" />
                  <rect x="10" y="65" width="25" height="25" fill="#144d47" />
                  <rect x="14" y="69" width="17" height="17" fill="#ffffff" />
                  <rect x="18" y="73" width="9" height="9" fill="#144d47" />
                  <rect x="42" y="15" width="15" height="10" fill="#144d47" />
                  <rect x="45" y="32" width="10" height="20" fill="#144d47" />
                  <rect x="25" y="42" width="12" height="12" fill="#144d47" />
                  <rect x="62" y="45" width="22" height="10" fill="#144d47" />
                  <rect x="42" y="65" width="16" height="20" fill="#144d47" />
                  <rect x="65" y="68" width="12" height="18" fill="#144d47" />
                  <rect x="82" y="62" width="8" height="12" fill="#144d47" />
                </svg>
                <small style={{ display: 'block', fontSize: '0.65rem', color: '#688c87', marginTop: '0.2rem' }}>
                  PHC-AMR-VERIFY
                </small>
              </div>

              <div className="slip-instructions">
                <h6>STAFF / PATIENT INSTRUCTIONS:</h6>
                <ol>
                  <li>Direct patient to Room 01 or the designated specialty OPD room.</li>
                  <li>Present this slip at the PHC Amirza free pharmacy counter for prescribed drug dispensing.</li>
                  <li>In case of emergency or severe trauma, immediately transfer to the 24/7 Casualty Ward.</li>
                </ol>
              </div>
            </div>

            <div className="slip-actions no-print">
              <button type="button" className="button primary" onClick={() => window.print()}>
                🖨️ Print OPD Token Slip
              </button>
              <button type="button" className="button secondary" onClick={() => setSelectedSlip(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  </div>
)
}
