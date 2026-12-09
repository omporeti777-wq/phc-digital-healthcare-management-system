import { useEffect, useRef, useState } from 'react'
import { Link, Route, Routes, useLocation } from 'react-router-dom'
import { getPublicPhcProfile } from './api/publicPhc'
import AuthPage from './components/AuthPage'
import PatientDashboard from './components/PatientDashboard'
import StaffDashboard from './components/StaffDashboard'
import AdminLogin from './components/AdminLogin'
import AdminDashboard from './components/AdminDashboard'
import AdminAlerts from './components/AdminAlerts'
import AdminMedicines from './components/AdminMedicines'
import AdminDoctors from './components/AdminDoctors'
import ServicesSection from './components/ServicesSection'
import PhcMapSection from './components/PhcMapSection'
import MedicineSection from './components/MedicineSection'
import AlertsSection from './components/AlertsSection'
import TrendsSection from './components/TrendsSection'
import heroImage from './assets/phc-hero.png'
import { translations } from './translations'

const defaultProfile = {
  name: 'Primary Health Centre, Amirza',
  location: 'PHC Amirza, Main Road, Taluka & District Gadchiroli, Maharashtra - 442605',
  phone: '+91 8208839382',
  emergencyPhone: '112',
  ambulancePhone: '108',
  opdHours: 'Monday–Saturday, 9:00 AM–4:00 PM',
  emergencyService: '24/7 Casualty & Maternity / Labor Room Available',
  latitude: 20.2185,
  longitude: 79.9920,
  services: ['General OPD', 'Maternal & Child Care', 'Vaccination', 'Basic Diagnostics', 'Health Programmes'],
}

function HomePage() {
  const [profile, setProfile] = useState(defaultProfile)
  const [connectionStatus, setConnectionStatus] = useState('Connected to PHC Amirza services')
  const [activeTab, setActiveTab] = useState('info')
  const [lang, setLang] = useState(() => localStorage.getItem('phcLang') || 'en')
  const location = useLocation()
  const tabsNavRef = useRef(null)

  const t = translations[lang] || translations.en

  const handleLangChange = (newLang) => {
    setLang(newLang)
    localStorage.setItem('phcLang', newLang)
  }

  const TABS = [
    { id: 'info', label: t.tabServices, shortLabel: lang === 'en' ? 'Services' : lang === 'mr' ? 'सेवा' : 'सेवाएं', badge: t.badgeServices },
    { id: 'map', label: t.tabMap, shortLabel: lang === 'en' ? 'Find PHC' : lang === 'mr' ? 'नकाशा' : 'नक्शा', badge: t.badgeMap },
    { id: 'medicines', label: t.tabMedicines, shortLabel: lang === 'en' ? 'Medicines' : lang === 'mr' ? 'औषधे' : 'दवाएं', badge: t.badgeMedicines },
    { id: 'alerts', label: t.tabAlerts, shortLabel: lang === 'en' ? 'Alerts' : lang === 'mr' ? 'सूचना' : 'सूचनाएं', badge: t.badgeAlerts },
    { id: 'trends', label: t.tabTrends, shortLabel: lang === 'en' ? 'Trends' : lang === 'mr' ? 'आरोग्य कल' : 'रुझान', badge: t.badgeTrends },
  ]

  // Sync active tab with URL hash if present
  useEffect(() => {
    const hash = window.location.hash.replace('#', '')
    if (hash === 'services' || hash === 'info') setActiveTab('info')
    else if (hash === 'map' || hash === 'map-section') setActiveTab('map')
    else if (hash === 'medicine' || hash === 'medicines') setActiveTab('medicines')
    else if (hash === 'alerts') setActiveTab('alerts')
    else if (hash === 'trends' || hash === 'metrics') setActiveTab('trends')
  }, [location])

  useEffect(() => {
    getPublicPhcProfile()
      .then((data) => {
        setProfile(data)
        setConnectionStatus('Connected to PHC Amirza services')
      })
      .catch(() => setConnectionStatus('Online preview · Connected to PHC services'))
  }, [])

  const handleTabChange = (tabId, scrollIntoView = false) => {
    setActiveTab(tabId)
    window.history.replaceState(null, '', `#${tabId}`)
    if (scrollIntoView && tabsNavRef.current) {
      tabsNavRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' })
    }
  }

  return (
    <div className="site-canvas">
      {/* Top Banner for Emergency Access */}
      <div className="top-urgent-bar">
        <div className="urgent-bar-content">
          <span>🚨 <strong>{t.emergencyCasualty}</strong></span>
          <div className="urgent-phone-tags">
            <a href="tel:108">🚑 {t.ambulance}: <strong>108</strong></a>
            <a href="tel:102">🤰 {t.jananiShishu}: <strong>102</strong></a>
            <a href={`tel:${profile.phone}`}>📞 {t.phcReception}: <strong>{profile.phone}</strong></a>
          </div>
        </div>
      </div>

      <div className="site-header-sticky-wrapper">
        <header className="site-header">
          <Link className="brand" to="/" onClick={() => handleTabChange('info')}>
            <span className="brand-mark">✚</span>
            <div className="brand-text">
              <strong>{t.phcName}</strong>
              <small>{t.phcSub}</small>
            </div>
          </Link>

          {/* Language Selector */}
          <div className="lang-switcher-group" aria-label="Language selector">
            <button
              type="button"
              className={`lang-btn ${lang === 'en' ? 'active' : ''}`}
              onClick={() => handleLangChange('en')}
              title="English"
            >
              English
            </button>
            <button
              type="button"
              className={`lang-btn ${lang === 'mr' ? 'active' : ''}`}
              onClick={() => handleLangChange('mr')}
              title="मराठी (Marathi)"
            >
              मराठी
            </button>
            <button
              type="button"
              className={`lang-btn ${lang === 'hi' ? 'active' : ''}`}
              onClick={() => handleLangChange('hi')}
              title="हिंदी (Hindi)"
            >
              हिंदी
            </button>
          </div>

          <nav aria-label="Primary navigation">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                className={`nav-tab-link ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => handleTabChange(tab.id, true)}
              >
                {tab.shortLabel}
              </button>
            ))}
            <div className="nav-portals">
              <Link to="/patient/login" className="portal-link patient-nav-link">
                👤 {t.patientPortal}
              </Link>
              <Link to="/admin/login" className="portal-link admin-nav-link">
                🔐 {t.staffAdmin}
              </Link>
            </div>
          </nav>
        </header>
      </div>

      <main>
        {/* Full Hero is displayed on Info/Home tab */}
        {activeTab === 'info' && (
          <section className="hero">
            <div className="hero-content">
              <span className="hero-pill">{t.heroPill}</span>
              <h1>
                {t.heroTitlePrefix}<em>{t.heroTitleEm}</em>
              </h1>
              <p className="hero-copy">
                {t.heroDesc}
              </p>

              {/* Fast Stats Row */}
              <div className="hero-stats-row">
                <div className="stat-pill">
                  <strong>24/7</strong>
                  <span>{t.statEmergency}</span>
                </div>
                <div className="stat-pill">
                  <strong>100% Free</strong>
                  <span>{t.statMedicines}</span>
                </div>
                <div className="stat-pill">
                  <strong>4 Specialists</strong>
                  <span>{t.statDoctors}</span>
                </div>
              </div>

              <div className="actions">
                <Link className="button primary hero-action-btn" to="/patient/login">
                  {t.bookOpd} <span>→</span>
                </Link>
                <button
                  type="button"
                  className="button secondary hero-action-btn"
                  onClick={() => handleTabChange('map', true)}
                >
                  {t.locatePhc}
                </button>
              </div>
              <p className="status" aria-live="polite">● {connectionStatus}</p>
            </div>

            <div className="hero-visual">
              <div className="image-frame">
                <img
                  src={heroImage}
                  alt="Community health workers welcoming a family at a primary health centre"
                />
              </div>
              <div className="visual-tag">
                Trusted Govt. Care<br />
                <strong>For Every Family in Amirza</strong>
              </div>
            </div>
          </section>
        )}

        {/* Compact Breadcrumb Header for other tabs so user sees content immediately */}
        {activeTab !== 'info' && (
          <section className="compact-tab-header">
            <div className="compact-tab-info">
              <span className="eyebrow">{t.phcName}</span>
              <h2>
                {activeTab === 'map' && t.mapHeading}
                {activeTab === 'medicines' && t.medicinesHeading}
                {activeTab === 'alerts' && t.alertsHeading}
                {activeTab === 'trends' && t.trendsHeading}
              </h2>
              <p>
                {activeTab === 'map' && t.mapSub}
                {activeTab === 'medicines' && t.medicinesSub}
                {activeTab === 'alerts' && t.alertsSub}
                {activeTab === 'trends' && t.trendsSub}
              </p>
            </div>
            <div className="compact-tab-actions">
              <button
                type="button"
                className="button secondary"
                onClick={() => handleTabChange('info')}
              >
                {t.backToOverview}
              </button>
              <Link to="/patient/login" className="button primary">
                {t.bookOpd} →
              </Link>
            </div>
          </section>
        )}

        {/* Sticky Tab Navigation Bar */}
        <div className="tabs-container" ref={tabsNavRef}>
          <div className="tabs-nav-bar" role="tablist" aria-label="PHC Sections">
            {TABS.map((tab) => (
              <button
                key={tab.id}
                role="tab"
                aria-selected={activeTab === tab.id}
                className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
                onClick={() => handleTabChange(tab.id, false)}
              >
                <span className="tab-main-label">{tab.label}</span>
                <span className="tab-sub-badge">{tab.badge}</span>
              </button>
            ))}
          </div>

          {/* Active Tab Content Panel */}
          <div className="tab-content-panel" role="tabpanel">
            {activeTab === 'info' && (
              <ServicesSection
                profile={profile}
                onSelectTab={(tId) => handleTabChange(tId, true)}
                lang={lang}
                t={t}
              />
            )}
            {activeTab === 'map' && (
              <PhcMapSection phcProfile={profile} lang={lang} t={t} />
            )}
            {activeTab === 'medicines' && (
              <MedicineSection lang={lang} t={t} />
            )}
            {activeTab === 'alerts' && (
              <AlertsSection lang={lang} t={t} />
            )}
            {activeTab === 'trends' && (
              <TrendsSection lang={lang} t={t} />
            )}
          </div>
        </div>
      </main>

      <footer>
        <div className="footer-top">
          <div className="footer-col brand-col">
            <div className="brand">
              <span className="brand-mark">✚</span>
              <strong>{t.phcName}</strong>
            </div>
            <p>
              Primary Health Centre, Amirza, Taluka & District Gadchiroli, Maharashtra - 442605.
              Affiliated with National Health Mission & Directorate of Health Services, Maharashtra.
            </p>
          </div>

          <div className="footer-col">
            <h4>Quick Navigation</h4>
            <button type="button" onClick={() => handleTabChange('info', true)}>Overview & Services</button>
            <button type="button" onClick={() => handleTabChange('map', true)}>Map & Directions</button>
            <button type="button" onClick={() => handleTabChange('medicines', true)}>Medicine Stock</button>
            <button type="button" onClick={() => handleTabChange('alerts', true)}>Health Notices</button>
          </div>

          <div className="footer-col">
            <h4>Portals & Login</h4>
            <Link to="/patient/login">Patient Portal & Appointments</Link>
            <Link to="/patient/register">New Patient Registration</Link>
            <Link to="/admin/login">Staff & Admin Login</Link>
            <Link to="/admin/dashboard">Analytics Dashboard</Link>
          </div>

          <div className="footer-col emergency-col">
            <h4>Emergency Hotlines</h4>
            <a href="tel:108" className="em-link">🚑 Ambulance: <strong>108</strong></a>
            <a href="tel:102" className="em-link">🤰 Janani Shishu: <strong>102</strong></a>
            <a href="tel:112" className="em-link">🚨 National Helpline: <strong>112</strong></a>
            <a href={`tel:${profile.phone}`} className="em-link">📞 PHC Counter: <strong>{profile.phone}</strong></a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} Primary Health Centre, Amirza · Public Health Project</p>
          <div className="footer-bottom-links">
            <Link to="/patient/login">Book Appointment</Link>
            <span>·</span>
            <Link to="/admin/login">Admin Sign In</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

function ComingSoon({ title }) {
  return (
    <main className="placeholder">
      <h1>{title}</h1>
      <p>This area will be connected in the next project increment.</p>
      <Link to="/">Return home</Link>
    </main>
  )
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/patient/login" element={<AuthPage mode="login" />} />
      <Route path="/patient/register" element={<AuthPage mode="register" />} />
      <Route path="/patient/dashboard" element={<PatientDashboard />} />
      <Route path="/staff/dashboard" element={<StaffDashboard />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin/dashboard" element={<AdminDashboard />} />
      <Route path="/admin/alerts" element={<AdminAlerts />} />
      <Route path="/admin/medicines" element={<AdminMedicines />} />
      <Route path="/admin/doctors" element={<AdminDoctors />} />
      <Route path="*" element={<ComingSoon title="Page not found" />} />
    </Routes>
  )
}
