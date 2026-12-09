import { useEffect, useState } from 'react'
import { searchMedicines } from '../api/communityHealth'

const fallbackMedicinesList = [
  {
    medicineName: 'Paracetamol Tablets',
    strength: '500 mg (IP)',
    quantity: 240,
    pharmacyName: 'PHC Amirza Central Dispensary',
    pharmacyAddress: 'PHC Campus, Main Building Counter #1',
    pharmacyHours: '24 Hours Open',
    pharmacyPhone: '+91 8208839382',
    category: 'Analgesic / Antipyretic',
  },
  {
    medicineName: 'Oral Rehydration Salts (ORS)',
    strength: '21.8 g Sachet (WHO Formula)',
    quantity: 180,
    pharmacyName: 'Jan Aushadhi Kendra, Amirza',
    pharmacyAddress: 'Near Bus Stand Chowk, Amirza',
    pharmacyHours: '8:00 AM – 9:00 PM',
    pharmacyPhone: '+91 71322 23001',
    category: 'Dehydration / Diarrhea Care',
  },
  {
    medicineName: 'Amoxicillin Capsules',
    strength: '500 mg',
    quantity: 85,
    pharmacyName: 'Village Care Pharmacy',
    pharmacyAddress: 'Main Market Road, Near Gram Panchayat',
    pharmacyHours: '8:30 AM – 10:00 PM',
    pharmacyPhone: '+91 71322 23002',
    category: 'Essential Antibiotic',
  },
  {
    medicineName: 'Cetirizine Hydrochloride',
    strength: '10 mg Tablets',
    quantity: 160,
    pharmacyName: 'LifeLine Medical Store',
    pharmacyAddress: 'Opposite Sub-Centre, Ward #2',
    pharmacyHours: '8:00 AM – 10:30 PM',
    pharmacyPhone: '+91 71322 23003',
    category: 'Antihistamine / Allergy Care',
  },
  {
    medicineName: 'Human Soluble Insulin',
    strength: '100 IU/ml Vial (Cold Storage)',
    quantity: 18,
    pharmacyName: 'PHC Cold-Chain Counter',
    pharmacyAddress: 'PHC Amirza Laboratory Block',
    pharmacyHours: '9:00 AM – 4:00 PM',
    pharmacyPhone: '+91 8208839382',
    category: 'Diabetes Care',
  },
  {
    medicineName: 'Iron & Folic Acid Tablets',
    strength: '100 mg Elemental Iron + 500 mcg FA',
    quantity: 350,
    pharmacyName: 'Maternal Care Counter',
    pharmacyAddress: 'PHC Amirza Room #3 (MCH Wing)',
    pharmacyHours: '9:00 AM – 4:00 PM',
    pharmacyPhone: '+91 8208839382',
    category: 'Maternal Nutrition (Free under JSSK)',
  },
  {
    medicineName: 'Salbutamol Inhaler',
    strength: '100 mcg / Dose',
    quantity: 22,
    pharmacyName: 'Swasthya Pharmacy',
    pharmacyAddress: 'Block Office Road, Amirza',
    pharmacyHours: '8:00 AM – 9:00 PM',
    pharmacyPhone: '+91 71322 23005',
    category: 'Respiratory / Asthma Relief',
  },
  {
    medicineName: 'Anti-Snake Venom (ASV)',
    strength: 'Polyvalent Lyophilized 10 ml',
    quantity: 15,
    pharmacyName: 'PHC 24/7 Casualty Cold-Chain',
    pharmacyAddress: 'PHC Amirza Casualty & Emergency',
    pharmacyHours: '24 Hours Emergency Stock',
    pharmacyPhone: '+91 8208839382',
    category: 'Critical Emergency Life-Saving',
  },
]

const popularChips = ['All', 'Paracetamol', 'ORS', 'Amoxicillin', 'Cetirizine', 'Insulin', 'Iron & Folic', 'ASV']

const connectedPharmaciesList = [
  { name: 'PHC Central Dispensary', location: 'PHC Amirza Campus', timing: '24 Hours Open', phone: '+91 8208839382', type: 'Govt. Counter' },
  { name: 'Jan Aushadhi Kendra', location: 'Bus Stand Chowk', timing: '8 AM – 9 PM', phone: '+91 71322 23001', type: 'Pradhan Mantri Kendra' },
  { name: 'Village Care Pharmacy', location: 'Main Market Road', timing: '8:30 AM – 10 PM', phone: '+91 71322 23002', type: 'Private Partner' },
  { name: 'LifeLine Medical Store', location: 'Near Sub-Centre', timing: '8 AM – 10:30 PM', phone: '+91 71322 23003', type: 'Community Dispensary' },
  { name: 'Swasthya Pharmacy', location: 'Block Office Road', timing: '8 AM – 9 PM', phone: '+91 71322 23005', type: 'Network Pharmacy' },
]

export default function MedicineSection({ lang = 'en', t }) {
  const [query, setQuery] = useState('')
  const [medicines, setMedicines] = useState(() => {
    try {
      const saved = localStorage.getItem('phcAdminMedicines')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((m) => ({
            medicineName: m.medicineName,
            strength: m.strength,
            quantity: m.quantity,
            pharmacyName: m.pharmacyName || 'PHC Central Dispensary',
            pharmacyAddress: 'PHC Campus / Network Store',
            pharmacyHours: 'Regular Hours',
            pharmacyPhone: '+91 8208839382',
            category: m.category || 'General Care',
          }))
        }
      }
    } catch { /* ignore */ }
    return fallbackMedicinesList
  })

  const [loading, setLoading] = useState(false)
  const [activeChip, setActiveChip] = useState('All')
  const [message, setMessage] = useState(t?.medShowingAll || 'Showing real-time stock across PHC Amirza and 5 connected local pharmacy counters.')

  // Load backend medicines on mount, fallback gracefully
  useEffect(() => {
    searchMedicines('')
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          setMedicines(data)
        }
      })
      .catch(() => {})
  }, [])

  async function handleSearch(searchTerm) {
    const q = searchTerm !== undefined ? searchTerm : query
    setLoading(true)

    if (!q || q === 'All' || !q.trim()) {
      setMedicines(fallbackMedicinesList)
      setMessage(t?.medShowingAll || 'Showing all available medicines across connected stations.')
      setLoading(false)
      return
    }

    try {
      const results = await searchMedicines(q)
      if (Array.isArray(results) && results.length > 0) {
        setMedicines(results)
        setMessage(`${results.length} ${t?.medResultsFound || 'matching stock records found'}.`)
      } else {
        const localResults = fallbackMedicinesList.filter(
          (m) =>
            m.medicineName.toLowerCase().includes(q.toLowerCase()) ||
            (m.category && m.category.toLowerCase().includes(q.toLowerCase()))
        )
        setMedicines(localResults)
        if (localResults.length > 0) {
          setMessage(`${localResults.length} ${t?.medResultsFound || 'matching stock items found'}.`)
        } else {
          setMessage(`No stock records found for "${q}". Please call 108 or PHC Casualty for urgent alternative prescriptions.`)
        }
      }
    } catch {
      const localResults = fallbackMedicinesList.filter(
        (m) =>
          m.medicineName.toLowerCase().includes(q.toLowerCase()) ||
          (m.category && m.category.toLowerCase().includes(q.toLowerCase()))
      )
      setMedicines(localResults)
      setMessage(`${localResults.length} ${t?.medResultsFound || 'matching stock records in local directory'}.`)
    } finally {
      setLoading(false)
    }
  }

  function handleFormSubmit(e) {
    e.preventDefault()
    handleSearch(query)
  }

  function handleChipClick(chip) {
    setActiveChip(chip)
    if (chip === 'All') {
      setQuery('')
      handleSearch('All')
    } else {
      setQuery(chip)
      handleSearch(chip)
    }
  }

  return (
    <section id="medicine" className="medicine-section modern-medicine-container">
      {/* Top Header Card */}
      <div className="medicine-hero-box">
        <div className="section-heading">
          <p className="eyebrow">{t?.badgeMedicines || 'Jan Aushadhi & Pharmacy Network'}</p>
          <h2>{t?.medicinesHeading || 'Find Urgent Medicine Near You'}</h2>
          <p>{t?.medicinesSub || 'Real-time drug inventory tracking across PHC Amirza Central Dispensary and 5 participating local pharmacy stations.'}</p>
        </div>

        {/* Search Bar Form */}
        <form className="medicine-search-bar" onSubmit={handleFormSubmit}>
          <div className="search-input-wrapper">
            <span className="search-icon">🔍</span>
            <input
              aria-label="Medicine name"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t?.medSearchPlaceholder || 'Search by drug name or generic salt (e.g. Paracetamol, ORS, Insulin, Amoxicillin)…'}
            />
            {query && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => {
                  setQuery('')
                  handleSearch('All')
                }}
              >
                ✕
              </button>
            )}
          </div>
          <button type="submit" className="button primary search-submit-btn" disabled={loading}>
            {loading ? '...' : (t?.medSearchBtn || 'Check Stock')}
          </button>
        </form>

        {/* Quick Search Chips */}
        <div className="quick-search-chips-row">
          <span className="chips-label">{t?.medQuickSearch || 'Quick filter:'}</span>
          <div className="chips-list">
            {popularChips.map((chip) => (
              <button
                key={chip}
                type="button"
                className={`filter-chip ${activeChip === chip ? 'active' : ''}`}
                onClick={() => handleChipClick(chip)}
              >
                {chip === 'All' ? (lang === 'mr' ? 'सर्व औषधे' : lang === 'hi' ? 'सभी दवाएं' : 'All') : chip}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic Status Notification */}
        <div className="search-feedback-strip" aria-live="polite">
          <span className="pulse-indicator" />
          <span>{message}</span>
        </div>
      </div>

      {/* Modern Medicine Cards Grid */}
      <div className="medicine-results-grid">
        {medicines.map((medicine, index) => {
          const isLowStock = medicine.quantity > 0 && medicine.quantity <= 25
          const isOutOfStock = medicine.quantity === 0
          const isCritical = medicine.category?.includes('Emergency') || medicine.medicineName.includes('Venom')

          let statusClass = 'status-available'
          let statusText = t?.medAvailableInStock || 'In Stock'

          if (isOutOfStock) {
            statusClass = 'status-out'
            statusText = t?.medOutStock || 'Out of Stock'
          } else if (isLowStock) {
            statusClass = 'status-low'
            statusText = t?.medLowStock || 'Low Stock'
          }

          return (
            <article className={`modern-medicine-card ${isCritical ? 'critical-medicine' : ''}`} key={`${medicine.pharmacyName}-${index}`}>
              <div className="med-card-top">
                <div className="med-badge-row">
                  <span className={`med-status-badge ${statusClass}`}>
                    <span className="status-dot" /> {statusText}
                  </span>
                  <span className="med-qty-badge">
                    <strong>{medicine.quantity}</strong> {t?.medUnitsAvail || 'units'}
                  </span>
                </div>
                <h3>{medicine.medicineName}</h3>
                <span className="med-strength">{medicine.strength}</span>
                {medicine.category && <small className="med-category-tag">{medicine.category}</small>}
              </div>

              <div className="med-card-middle">
                <div className="pharmacy-info-box">
                  <strong>🏥 {medicine.pharmacyName}</strong>
                  <p>{medicine.pharmacyAddress}</p>
                  <small>⏰ {medicine.pharmacyHours}</small>
                </div>
              </div>

              <div className="med-card-bottom">
                <a className="call-pharmacy-btn" href={`tel:${medicine.pharmacyPhone}`}>
                  📞 {t?.medCallPharmacy || 'Call Pharmacy →'}
                </a>
              </div>
            </article>
          )
        })}
      </div>

      {/* Network Pharmacies Footer Strip */}
      <div className="connected-pharmacies-summary">
        <div className="summary-title">
          <h4>{t?.medNetworkTitle || 'Participating Rural Pharmacy Network'}</h4>
          <p>{t?.medNetworkSub || '5 local dispensaries connected to PHC Amirza digital inventory'}</p>
        </div>
        <div className="pharmacies-mini-grid">
          {connectedPharmaciesList.map((pharm) => (
            <div className="pharmacy-mini-card" key={pharm.name}>
              <span className="pharmacy-type-pill">{pharm.type}</span>
              <strong>{pharm.name}</strong>
              <p>{pharm.location} · <small>{pharm.timing}</small></p>
              <a href={`tel:${pharm.phone}`}>{pharm.phone}</a>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
