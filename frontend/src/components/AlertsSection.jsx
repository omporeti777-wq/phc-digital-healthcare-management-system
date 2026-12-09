import { useEffect, useState } from 'react'
import { getAlerts } from '../api/communityHealth'

const TRILINGUAL_ALERTS = [
  {
    id: 1,
    category: 'Prevention',
    icon: '🦟',
    translations: {
      en: {
        title: 'Monsoon Dengue & Malaria Prevention Drive',
        description: 'Weekly dry-day observed every Sunday. Ensure water coolers, tyres, and open containers are emptied and cleaned to prevent mosquito breeding. ASHA workers are conducting house-to-house fever surveys.',
        urgency: 'High Priority',
        date: 'Active This Week',
        location: 'All Amirza Wards & Sub-Centres',
      },
      mr: {
        title: 'पावसाळी डेंग्यू व हिवताप (मलेरिया) प्रतिबंधक मोहीम',
        description: 'दर रविवारी कोरडा दिवस पाळावा. डासांची उत्पत्ती रोखण्यासाठी कुलर, जुने टायर्स व उघडी भांडी रिकामी करून स्वच्छ ठेवावीत. आशा सेविकांमार्फत घरोघरी ताप सर्वेक्षण सुरू आहे.',
        urgency: 'उच्च प्राधान्य',
        date: 'या आठवड्यात सक्रिय',
        location: 'आमिर्झा सर्व वॉर्ड व उपकेंद्रे',
      },
      hi: {
        title: 'मानसून डेंगू एवं मलेरिया रोकथाम अभियान',
        description: 'प्रत्येक रविवार को शुष्क दिवस मनाएं। मच्छरों के प्रजनन को रोकने के लिए कूलर, पुराने टायर और खुले बर्तनों का पानी खाली करें। आशा कार्यकर्ताओं द्वारा घर-घर जाकर बुखार सर्वेक्षण किया जा रहा है।',
        urgency: 'उच्च प्राथमिकता',
        date: 'इस सप्ताह सक्रिय',
        location: 'आमिर्झा के सभी वार्ड एवं उप-केंद्र',
      },
    },
  },
  {
    id: 2,
    category: 'Treatment',
    icon: '🤰',
    translations: {
      en: {
        title: 'Free Maternal Health & ANC Checkup Camp',
        description: 'Every Thursday at PHC Amirza: Free ultrasound scanning referrals, maternal hemoglobin testing, nutritional counselling, and iron-folic acid supplement distribution for expectant mothers.',
        urgency: 'Weekly Clinic',
        date: 'Every Thursday · 9 AM - 2 PM',
        location: 'Maternity Wing, Room #3',
      },
      mr: {
        title: 'मोफत माता आरोग्य व गरोदर महिला तपासणी (ANC) शिबिर',
        description: 'दर गुरुवारी प्रा. आ. केंद्र आमिर्झा येथे: मोफत सोनोग्राफी संदर्भ सेवा, हिमोग्लोबिन तपासणी, पौष्टिक आहार समुपदेशन आणि गरोदर मातांसाठी लोह-फॉलिक ॲसिड गोळ्यांचे मोफत वाटप.',
        urgency: 'साप्ताहिक तपासणी',
        date: 'दर गुरुवारी · सकाळी ९ ते दुपारी २',
        location: 'प्रसूती विभाग, कक्ष क्र. ३',
      },
      hi: {
        title: 'निःशुल्क मातृ स्वास्थ्य एवं प्रसव पूर्व (ANC) जांच शिविर',
        description: 'प्रत्येक गुरुवार प्राथमिक स्वास्थ्य केंद्र आमिर्झा में: गर्भवती माताओं के लिए मुफ्त अल्ट्रासाउंड जांच रेफरल, हीमोग्लोबिन परीक्षण, पोषण परामर्श और आयरन-फोलिक एसिड गोलियों का वितरण।',
        urgency: 'साप्ताहिक क्लिनिक',
        date: 'प्रत्येक गुरुवार · सुबह ९ से दोपहर २',
        location: 'मातृ स्वास्थ्य विभाग, कक्ष सं. ३',
      },
    },
  },
  {
    id: 3,
    category: 'Vaccination',
    icon: '👶',
    translations: {
      en: {
        title: 'Universal Childhood Immunization Day',
        description: 'Routine immunization session conducted every Wednesday. BCG, Oral Polio (OPV), Pentavalent, Rotavirus, and Measles-Rubella (MR) vaccines administered free of charge under UIP guidelines.',
        urgency: 'Routine Programme',
        date: 'Every Wednesday · 9 AM - 1 PM',
        location: 'Immunization Room #2',
      },
      mr: {
        title: 'सार्वत्रिक बाल लसीकरण दिन (ममता दिवस)',
        description: 'दर बुधवारी नियमित बाल लसीकरण सत्र. राष्ट्रीय लसीकरण मार्गदर्शक तत्त्वांतर्गत बीसीजी, पोलिओ (OPV), पेंटाव्हॅलेंट, रोटाव्हायरस व गोवर-रुबेला (MR) लस मोफत दिली जाते.',
        urgency: 'नियमित मोहीम',
        date: 'दर बुधवारी · सकाळी ९ ते दुपारी १',
        location: 'लसीकरण कक्ष क्र. २',
      },
      hi: {
        title: 'सार्वभौमिक बाल नियमित टीकाकरण दिवस',
        description: 'प्रत्येक बुधवार को नियमित टीकाकरण सत्र आयोजित किया जाता है। राष्ट्रीय दिशानिर्देशों के तहत बीसीजी, पोलियो (OPV), पेंटावेलेंट, रोटावायरस और खसरा-रूबेला (MR) टीके निःशुल्क दिए जाते हैं।',
        urgency: 'नियमित कार्यक्रम',
        date: 'प्रत्येक बुधवार · सुबह ९ से दोपहर १',
        location: 'टीकाकरण कक्ष सं. २',
      },
    },
  },
  {
    id: 4,
    category: 'Emergency',
    icon: '🚨',
    translations: {
      en: {
        title: '24/7 Snakebite Anti-Venom & First Response',
        description: 'PHC Amirza maintains 24/7 emergency cold-chain stock of lyophilized ASV (Anti-Snake Venom) and life-support oxygen. In case of snakebite: keep patient calm, do not cut or tourniquet, rush directly to casualty.',
        urgency: '24/7 Casualty',
        date: 'Available 24 Hours / 7 Days',
        location: 'Casualty & Emergency Ward',
      },
      mr: {
        title: '२४/७ सर्पदंश प्रतिबंधक विष (ASV) व तातडीची वैद्यकीय मदत',
        description: 'प्रा. आ. केंद्र आमिर्झा येथे सर्पदंश प्रतिबंधक लस (Anti-Snake Venom) आणि प्राणवायू (Oxygen) चोवीस तास उपलब्ध आहे. सर्पदंश झाल्यास रुग्णाला घाबरू देऊ नका, जखमेवर कापू नका, थेट आपत्कालीन कक्षात आणा.',
        urgency: '२४/७ आपत्कालीन',
        date: '२४ तास / ७ दिवस उपलब्ध',
        location: 'आपत्कालीन व अपघात कक्ष',
      },
      hi: {
        title: '२४/७ सर्पदंश रोधी विष (ASV) एवं त्वरित प्राथमिक उपचार',
        description: 'प्राथमिक स्वास्थ्य केंद्र आमिर्झा में एंटी-स्नेक वेनम (ASV) और ऑक्सीजन २४ घंटे उपलब्ध है। सर्पदंश होने पर मरीज को शांत रखें, चीरा या बांध न लगाएं, सीधे आपातकालीन वार्ड में लाएं।',
        urgency: '२४/७ आपातकालीन',
        date: '२४ घंटे / ७ दिन उपलब्ध',
        location: 'आपातकालीन वार्ड',
      },
    },
  },
  {
    id: 5,
    category: 'Prevention',
    icon: '💧',
    translations: {
      en: {
        title: 'Safe Drinking Water & Diarrhea Control',
        description: 'Free chlorine tablets (halazone) and ORS (Oral Rehydration Salts) are available for collection at the PHC counter. Boil drinking water during heavy rainfall.',
        urgency: 'Health Advisory',
        date: 'Seasonal Advisory',
        location: 'Dispensary Counter',
      },
      mr: {
        title: 'स्वच्छ पिण्याचे पाणी व अतिसार (जुलाब) प्रतिबंध',
        description: 'पाणी शुद्धीकरणासाठी क्लोरीन गोळ्या आणि ओआरएस (ORS) पाकिटे औषध वाटप खिडकीवर मोफत उपलब्ध आहेत. मुसळधार पावसात पाणी उकळून प्यावे.',
        urgency: 'आरोग्य सूचना',
        date: 'हंगामी सूचना',
        location: 'औषध वितरण कक्ष',
      },
      hi: {
        title: 'सुरक्षित पेयजल एवं डायरिया नियंत्रण परामर्श',
        description: 'मुफ्त क्लोरीन गोलियां और ओआरएस (ORS) पैकेट स्वास्थ्य केंद्र की खिड़की पर उपलब्ध हैं। बरसात के मौसम में पानी को उबालकर ही पिएं।',
        urgency: 'स्वास्थ्य परामर्श',
        date: 'मौसमी परामर्श',
        location: 'औषधि वितरण पटल',
      },
    },
  },
  {
    id: 6,
    category: 'Treatment',
    icon: '🩺',
    translations: {
      en: {
        title: 'Non-Communicable Disease (NCD) Screening Day',
        description: 'Free screening for Diabetes, Hypertension, and common chronic conditions. Digital BP monitoring and glucometer checks for all citizens aged 30 and above.',
        urgency: 'Specialist Visit',
        date: 'Every Tuesday & Friday',
        location: 'NCD Clinic Room #4',
      },
      mr: {
        title: 'असंसर्गजन्य रोग (NCD) मोफत तपासणी दिवस',
        description: 'मधुमेह, उच्च रक्तदाब व जुनाट आजारांची मोफत तपासणी. ३० वर्षे व त्यावरील सर्व नागरिकांसाठी डिजिटल रक्तदाब व रक्तातील साखरेची तपासणी केली जाते.',
        urgency: 'विशेष तपासणी',
        date: 'दर मंगळवार व शुक्रवार',
        location: 'एनसीडी कक्ष क्र. ४',
      },
      hi: {
        title: 'गैर-संचारी रोग (NCD) निःशुल्क जांच दिवस',
        description: 'मधुमेह, उच्च रक्तचाप (बीपी) और सामान्य पुरानी बीमारियों की मुफ्त जांच। ३० वर्ष और उससे अधिक आयु के सभी नागरिकों के लिए डिजिटल बीपी व शुगर परीक्षण।',
        urgency: 'विशेष जांच',
        date: 'प्रत्येक मंगलवार एवं शुक्रवार',
        location: 'एनसीडी कक्ष सं. ४',
      },
    },
  },
]

const categoryLabels = {
  Prevention: { en: 'Prevention', mr: 'प्रतिबंधक', hi: 'रोकथाम' },
  Treatment: { en: 'Treatment', mr: 'उपचार', hi: 'उपचार' },
  Vaccination: { en: 'Vaccination', mr: 'लसीकरण', hi: 'टीकाकरण' },
  Emergency: { en: 'Emergency', mr: 'आपत्कालीन', hi: 'आपातकालीन' },
}

export default function AlertsSection({ lang = 'en', t }) {
  const currentLang = ['en', 'mr', 'hi'].includes(lang) ? lang : 'en'

  const [alerts, setAlerts] = useState(() => {
    try {
      const saved = localStorage.getItem('phcAdminAlerts')
      if (saved) {
        const parsed = JSON.parse(saved)
        if (Array.isArray(parsed) && parsed.length > 0) {
          // If stored has items, merge them or use them
          return parsed.map((item) => ({
            ...item,
            icon: item.category === 'Emergency' ? '🚨' : item.category === 'Vaccination' ? '👶' : item.category === 'Treatment' ? '🩺' : '🦟',
            urgency: item.category === 'Emergency' ? 'Urgent' : 'Public Notice',
            date: item.publishedOn || 'Active',
            location: 'PHC Amirza',
          }))
        }
      }
    } catch { /* ignore */ }
    return TRILINGUAL_ALERTS
  })

  const [selectedCategory, setSelectedCategory] = useState('All')
  const [searchQuery, setSearchQuery] = useState('')

  useEffect(() => {
    getAlerts()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const enriched = data.map((item) => ({
            ...item,
            icon: item.category === 'Emergency' ? '🚨' : item.category === 'Vaccination' ? '👶' : item.category === 'Treatment' ? '🩺' : '🌿',
            urgency: item.category === 'Emergency' ? 'Urgent' : 'Public Notice',
            date: item.publishedOn ? item.publishedOn.split('T')[0] : 'Recent',
            location: 'PHC Amirza Campus',
          }))
          setAlerts(enriched)
        }
      })
      .catch(() => {})
  }, [])

  const categories = [
    { id: 'All', label: currentLang === 'mr' ? 'सर्व सूचना' : currentLang === 'hi' ? 'सभी सूचनाएं' : (t?.alertCatAll || 'All Notices') },
    { id: 'Prevention', label: currentLang === 'mr' ? 'प्रतिबंधक' : currentLang === 'hi' ? 'रोकथाम' : (t?.alertCatPrevention || 'Prevention') },
    { id: 'Treatment', label: currentLang === 'mr' ? 'उपचार' : currentLang === 'hi' ? 'उपचार' : (t?.alertCatTreatment || 'Treatment') },
    { id: 'Vaccination', label: currentLang === 'mr' ? 'लसीकरण' : currentLang === 'hi' ? 'टीकाकरण' : (t?.alertCatVaccination || 'Vaccination') },
    { id: 'Emergency', label: currentLang === 'mr' ? 'आपत्कालीन' : currentLang === 'hi' ? 'आपातकालीन' : (t?.alertCatEmergency || 'Emergency') },
  ]

  // Helper to get localized fields for an alert
  const getLocalizedAlert = (alert) => {
    if (alert.translations && alert.translations[currentLang]) {
      const trans = alert.translations[currentLang]
      return {
        ...alert,
        title: trans.title,
        description: trans.description,
        urgency: trans.urgency,
        date: trans.date,
        location: trans.location,
        categoryLocalized: categoryLabels[alert.category]?.[currentLang] || alert.category,
      }
    }

    // Default or dynamic admin alerts
    let localizedCategory = categoryLabels[alert.category]?.[currentLang] || alert.category
    let localizedUrgency = alert.urgency || (alert.category === 'Emergency' ? (currentLang === 'mr' ? 'आपत्कालीन' : currentLang === 'hi' ? 'आपातकालीन' : 'Urgent') : (currentLang === 'mr' ? 'सार्वजनिक सूचना' : currentLang === 'hi' ? 'सार्वजनिक सूचना' : 'Public Notice'))

    return {
      ...alert,
      categoryLocalized: localizedCategory,
      urgency: localizedUrgency,
    }
  }

  const localizedAlerts = alerts.map(getLocalizedAlert)

  const filteredAlerts = localizedAlerts.filter((a) => {
    const matchesCategory =
      selectedCategory === 'All' ||
      (a.category || '').toLowerCase() === selectedCategory.toLowerCase()
    const q = searchQuery.toLowerCase()
    const matchesSearch =
      searchQuery === '' ||
      (a.title || '').toLowerCase().includes(q) ||
      (a.description || '').toLowerCase().includes(q) ||
      (a.categoryLocalized || '').toLowerCase().includes(q)
    return matchesCategory && matchesSearch
  })

  return (
    <section id="alerts" className="alerts-section-wrapper">
      {/* Alerts Hero / Header Bar */}
      <div className="alerts-header-card">
        <div className="section-heading">
          <p className="eyebrow">{t?.alertsEyebrow || (currentLang === 'mr' ? 'सामुदायिक आरोग्य सूचना' : currentLang === 'hi' ? 'सामुदायिक स्वास्थ्य सूचनाएं' : 'Community Health Notices')}</p>
          <h2>{t?.alertsTitle || (currentLang === 'mr' ? 'थेट सूचना व साथरोग नियंत्रण मार्गदर्शन' : currentLang === 'hi' ? 'लाइव परामर्श एवं महामारी नियंत्रण दिशानिर्देश' : 'Live Advisories & Epidemic Guidance')}</h2>
          <p>
            {t?.alertsSub || (currentLang === 'mr' ? 'प्राथमिक आरोग्य केंद्र आमिर्झा येथील वैद्यकीय अधिकाऱ्यांद्वारे जारी केलेल्या अधिकृत आरोग्य सूचना, प्रतिबंधात्मक मोहिमा आणि लसीकरण शिबिरांची माहिती.' : currentLang === 'hi' ? 'प्राथमिक स्वास्थ्य केंद्र आमिर्झा के चिकित्सा अधिकारियों द्वारा जारी आधिकारिक सार्वजनिक सूचनाएं, रोकथाम अभियान एवं टीकाकरण शिविर।' : 'Official public notices, active prevention drives, vaccination camps, and epidemic guidance issued by Medical Officers at PHC Amirza.')}
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="alerts-controls-row">
          <div className="alerts-search-box">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder={t?.alertsSearchPlaceholder || (currentLang === 'mr' ? 'लक्षण, आजार किंवा शब्दाने सूचना शोधा...' : currentLang === 'hi' ? 'लक्षण, बीमारी या कीवर्ड से स्वास्थ्य परामर्श खोजें...' : 'Search health advisories by symptom, disease, or keyword...')}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="alerts-search-input"
            />
            {searchQuery && (
              <button
                type="button"
                className="clear-search-btn"
                onClick={() => setSearchQuery('')}
                title="Clear search"
              >
                ✕
              </button>
            )}
          </div>

          <div className="alerts-cat-pills">
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                className={`cat-pill ${selectedCategory === cat.id ? 'active' : ''}`}
                onClick={() => setSelectedCategory(cat.id)}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Grid of Alert Cards */}
      <div className="alerts-cards-grid">
        {filteredAlerts.map((alert) => {
          const categoryClass = alert.category?.toLowerCase() || 'prevention'

          return (
            <article className={`modern-alert-card category-${categoryClass}`} key={alert.id}>
              <div className="alert-card-header">
                <div className="alert-icon-pill">
                  <span>{alert.icon || '📢'}</span>
                </div>
                <div className="alert-meta">
                  <span className={`alert-category-badge badge-${categoryClass}`}>
                    {alert.categoryLocalized || alert.category}
                  </span>
                  <span className="alert-urgency-tag">{alert.urgency}</span>
                </div>
              </div>

              <div className="alert-card-body">
                <h3>{alert.title}</h3>
                <p>{alert.description}</p>
              </div>

              <div className="alert-card-footer">
                <div className="alert-info-row">
                  <span>📅 {alert.date}</span>
                  <span>📍 {alert.location}</span>
                </div>
              </div>
            </article>
          )
        })}

        {filteredAlerts.length === 0 && (
          <div className="no-alerts-placeholder">
            <span>🔍</span>
            <h3>
              {currentLang === 'mr' ? 'कोणतीही आरोग्य सूचना आढळली नाही' : currentLang === 'hi' ? 'कोई स्वास्थ्य सूचना नहीं मिली' : 'No advisories match your search'}
            </h3>
            <p>
              {currentLang === 'mr' ? 'दुसरा शब्द वापरून शोधा किंवा कॅटेगरी फिल्टर रीसेट करा.' : currentLang === 'hi' ? 'अन्य शब्द खोजें या श्रेणी फ़िल्टर साफ़ करें।' : 'Try searching with another health term or clear your category filter.'}
            </p>
            <button
              type="button"
              className="button secondary"
              onClick={() => {
                setSelectedCategory('All')
                setSearchQuery('')
              }}
            >
              {currentLang === 'mr' ? 'फिल्टर रीसेट करा' : currentLang === 'hi' ? 'फ़िल्टर रीसेट करें' : 'Reset Filters'}
            </button>
          </div>
        )}
      </div>

      {/* Emergency Guidance Ribbon at Bottom */}
      <div className="emergency-advisory-ribbon">
        <div className="ribbon-text">
          <strong>🚨 {t?.alertUrgentNotice || (currentLang === 'mr' ? 'तातडीच्या वैद्यकीय मदतीची गरज आहे?' : currentLang === 'hi' ? 'आपातकालीन चिकित्सा सहायता चाहिए?' : 'Need Emergency Medical Help?')}</strong>
          <p>
            {currentLang === 'mr'
              ? 'तातडीची प्रसूती, गंभीर दुखापत, विषारी सर्पदंश किंवा विषबाधा झाल्यास त्वरित १०८ (रुग्णवाहिका) क्रमांकावर संपर्क करा किंवा थेट प्राथमिक आरोग्य केंद्र आमिर्झा येथे या.'
              : currentLang === 'hi'
              ? 'आपातकालीन प्रसव, गंभीर चोट, विषैले सर्पदंश या विषाक्तता के मामले में तुरंत १०८ (एम्बुलेंस) पर कॉल करें या सीधे प्राथमिक स्वास्थ्य केंद्र आमिर्झा पहुंचें।'
              : 'For emergency delivery, severe injuries, venomous snakebites, or poisoning, call 108 (Ambulance) or proceed directly to PHC Amirza Casualty Ward.'}
          </p>
        </div>
        <div className="ribbon-actions">
          <a href="tel:108" className="button primary call-108-btn">
            {currentLang === 'mr' ? '🚑 १०८ रुग्णवाहिका बोलवा' : currentLang === 'hi' ? '🚑 १०८ एम्बुलेंस को कॉल करें' : '🚑 Call 108 Ambulance'}
          </a>
        </div>
      </div>
    </section>
  )
}
