import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getDoctors, INITIAL_DOCTORS } from '../api/doctors'

export default function DoctorDirectory({ lang = 'en', t }) {
  const [doctorsList, setDoctorsList] = useState(INITIAL_DOCTORS)
  const [selectedDept, setSelectedDept] = useState('ALL')

  const loadDoctors = async () => {
    const list = await getDoctors()
    if (list && list.length > 0) {
      setDoctorsList(list)
    }
  }

  useEffect(() => {
    loadDoctors()
    const handleSync = () => loadDoctors()
    window.addEventListener('phcDoctorsUpdated', handleSync)
    return () => window.removeEventListener('phcDoctorsUpdated', handleSync)
  }, [])

  const departments = ['ALL', 'General Medicine', 'Maternal Care', 'AYUSH', 'Dental', 'Pediatrics']

  const filteredDoctors = selectedDept === 'ALL'
    ? doctorsList
    : doctorsList.filter((doc) => {
        const dept = (doc.department || '').toLowerCase()
        if (selectedDept === 'General Medicine') return dept.includes('general') || dept.includes('medicine')
        if (selectedDept === 'Maternal Care') return dept.includes('maternal') || dept.includes('obstetrics') || dept.includes('gyn')
        if (selectedDept === 'AYUSH') return dept.includes('ayush')
        if (selectedDept === 'Dental') return dept.includes('dental')
        if (selectedDept === 'Pediatrics') return dept.includes('pediatric') || dept.includes('child')
        return dept.includes(selectedDept.toLowerCase())
      })

  return (
    <section id="doctors-directory" className="section-doctors-directory">
      <div className="section-heading-row">
        <div>
          <span className="eyebrow">{t?.doctorsSub || 'Our Medical Officers'}</span>
          <h2>{t?.doctorsTitle || 'Doctor Directory & Consultation Roster'}</h2>
          <p className="section-subtitle">
            {t?.doctorsDesc || 'Experienced doctors available for consultation, check-ups, and maternal care at PHC Amirza.'}
          </p>
        </div>

        {/* Dept Filter Tabs */}
        <div className="dept-filter-pills" role="tablist">
          {departments.map((dept) => (
            <button
              key={dept}
              type="button"
              className={`dept-pill ${selectedDept === dept ? 'active' : ''}`}
              onClick={() => setSelectedDept(dept)}
            >
              {dept === 'ALL' ? (lang === 'mr' ? 'सर्व डॉक्टर' : lang === 'hi' ? 'सभी डॉक्टर' : 'All Doctors') : dept}
            </button>
          ))}
        </div>
      </div>

      <div className="doctors-grid">
        {filteredDoctors.map((doc) => (
          <article className="doctor-card" key={doc.id}>
            <div className="doctor-card-top">
              <div className="doctor-avatar" style={{ background: doc.avatarBg || '#e6f4ea', color: doc.avatarColor || '#137333' }}>
                <span className="avatar-emoji">{doc.icon || '👨‍⚕️'}</span>
              </div>
              <div className="doctor-title-area">
                <span className={`duty-badge ${doc.status === 'On Duty Today' ? 'duty-active' : 'duty-normal'}`}>
                  <span className="pulsing-dot" /> {doc.status}
                </span>
                <h3>{doc.name}</h3>
                <span className="doctor-designation">{doc.designation}</span>
              </div>
            </div>

            <div className="doctor-details-list">
              <div className="detail-item">
                <span className="detail-icon">🎓</span>
                <div>
                  <strong>{lang === 'mr' ? 'पदवी:' : lang === 'hi' ? 'योग्यता:' : 'Qualification:'}</strong> {doc.qualification}
                  <small className="reg-no">Reg: {doc.registrationNo}</small>
                </div>
              </div>

              <div className="detail-item">
                <span className="detail-icon">📍</span>
                <div>
                  <strong>{lang === 'mr' ? 'तपासणी कक्ष:' : lang === 'hi' ? 'परामर्श कक्ष:' : 'Consultation Room:'}</strong> {doc.room} ({doc.department})
                </div>
              </div>

              <div className="detail-item">
                <span className="detail-icon">⏰</span>
                <div>
                  <strong>{lang === 'mr' ? 'ओपीडी वेळ:' : lang === 'hi' ? 'ओपीडी समय:' : 'OPD Hours:'}</strong> {doc.timings}
                </div>
              </div>

              <div className="detail-item">
                <span className="detail-icon">🗣️</span>
                <div>
                  <strong>{lang === 'mr' ? 'भाषा:' : lang === 'hi' ? 'भाषाएं:' : 'Languages:'}</strong> {doc.languages}
                </div>
              </div>
            </div>

            <div className="doctor-card-footer">
              <span className="exp-tag">⭐ {doc.experience}</span>
              <Link
                to="/patient/login"
                className="button primary doctor-book-btn"
                title={`Book OPD Token with ${doc.name}`}
              >
                {t?.bookWithDoctor || 'Book OPD Token →'}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  )
}
