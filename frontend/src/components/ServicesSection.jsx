import { Link } from 'react-router-dom'
import DoctorDirectory from './DoctorDirectory'
import HealthEducation from './HealthEducation'
import ImmunizationTracker from './ImmunizationTracker'

export default function ServicesSection({ profile, onSelectTab, lang = 'en', t }) {
  const emergencyPhone = profile?.emergencyPhone || '112'
  const ambulancePhone = profile?.ambulancePhone || '108'

  const services = profile?.services || [
    'General OPD',
    'Maternal & Child Care',
    'Vaccination',
    'Basic Diagnostics',
    'Health Programmes',
  ]

  const serviceDescriptions = [
    'Outpatient consultations, routine physical examinations, blood pressure monitoring, and general prescription medications.',
    'Antenatal Care (ANC), Postnatal Care (PNC), iron supplementation, and 24/7 safe institutional delivery services.',
    'Universal Immunization Programme (UIP) for infants and pregnant mothers every Wednesday free of cost.',
    'Essential pathology lab testing including blood sugar, hemoglobin, rapid malaria kit, and urine tests.',
    'National TB elimination program (NTEP), National Vector Borne Disease Control, and non-communicable disease screening.',
  ]

  const scrollToSubSection = (id) => {
    const el = document.getElementById(id)
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="tab-pane-services">
      {/* Quick Jump Sub-Navigation Chips */}
      <div className="subnav-quick-chips">
        <button type="button" onClick={() => scrollToSubSection('services-grid')}>
          🏥 Core Services
        </button>
        <button type="button" onClick={() => scrollToSubSection('doctors-directory')}>
          👨‍⚕️ Doctors & Duty Roster
        </button>
        <button type="button" onClick={() => scrollToSubSection('health-education')}>
          🐍 First Aid & Education
        </button>
        <button type="button" onClick={() => scrollToSubSection('immunization-calculator')}>
          💉 Child Vaccine Calculator
        </button>
      </div>

      {/* Quick Info Strip */}
      <section className="quick-info" aria-label="PHC quick information">
        <article>
          <span>{t?.quickOpdHours || 'OPD hours'}</span>
          <strong>{profile?.opdHours || 'Mon–Sat, 9:00 AM–4:00 PM'}</strong>
        </article>
        <article>
          <span>{t?.quickLocation || 'Location'}</span>
          <strong>{profile?.location || 'PHC Amirza, Gadchiroli'}</strong>
        </article>
        <article>
          <span>{t?.quickContact || 'Helpline Contact'}</span>
          <strong>{profile?.phone || '+91 8208839382'}</strong>
        </article>
      </section>

      {/* Emergency Quick Action Banner */}
      <section id="emergency" className="emergency emergency-expanded">
        <div>
          <p className="eyebrow">{t?.needUrgentHelp || 'Need Urgent Medical Assistance?'}</p>
          <h2>Emergency & Ambulance Services</h2>
          <p>
            {t?.emergencyDesc || 'PHC Amirza casualty and maternity wards are operational 24 hours a day, 7 days a week. For medical transport or life-threatening emergencies, call the helpline directly.'}
          </p>
          <div className="emergency-actions">
            <a className="emergency-number" href={`tel:${emergencyPhone}`}>
              {emergencyPhone}
              <small>{t?.nationalEmergency || 'National Emergency'}</small>
            </a>
            <a className="emergency-number ambulance" href={`tel:${ambulancePhone}`}>
              {ambulancePhone}
              <small>{t?.freeAmbulance || 'Free Ambulance'}</small>
            </a>
            <a className="emergency-number pregnant-transport" href="tel:102">
              102
              <small>{t?.motherTransport || 'Mother Transport'}</small>
            </a>
          </div>
        </div>
      </section>

      {/* Services Grid */}
      <section id="services-grid" className="section" style={{ paddingTop: '1rem' }}>
        <p className="eyebrow">{t?.servicesSub || 'What We Provide'}</p>
        <h2>{t?.servicesTitle || 'Essential Community Healthcare Services'}</h2>
        <div className="cards">
          {services.map((service, index) => (
            <article className="card" key={service}>
              <span className="service-icon">{['✚', '♥', '◉', '⌁', '☀'][index % 5]}</span>
              <h3>{service}</h3>
              <p>{serviceDescriptions[index] || 'Reliable information and care coordinated through your PHC.'}</p>
              <div className="card-actions-bottom">
                <Link to="/patient/login" className="book-slot-link">
                  {t?.bookOpd || 'Book Appointment'} →
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Doctors Directory Section */}
      <DoctorDirectory lang={lang} t={t} />

      {/* Rural Health Education & First Aid Library */}
      <HealthEducation lang={lang} t={t} />

      {/* Interactive Child Immunization Schedule Calculator */}
      <ImmunizationTracker lang={lang} t={t} />

      {/* Quick Links To Other Tabs */}
      <section className="services-footer-banner">
        <div className="banner-content">
          <h3>Need to visit in person or find urgent medicines?</h3>
          <p>Check the live driving route to PHC Amirza or search medicine availability in our network.</p>
        </div>
        <div className="banner-buttons">
          <button type="button" className="button primary" onClick={() => onSelectTab('map')}>
            📍 View Map & Route
          </button>
          <button type="button" className="button secondary" onClick={() => onSelectTab('medicines')}>
            💊 Check Medicines
          </button>
        </div>
      </section>
    </div>
  )
}
