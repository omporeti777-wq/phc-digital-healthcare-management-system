import { useState } from 'react'

export const HEALTH_GUIDES = [
  {
    id: 'snakebite',
    category: 'emergency',
    categoryName: '🚨 Emergency First Aid',
    badgeClass: 'badge-emergency',
    icon: '🐍',
    title: 'Snakebite First Aid & ASV Protocol',
    subtitle: 'Immediate steps in the first 60 minutes save lives. Anti-Snake Venom is stocked at PHC Amirza.',
    emergencyNotice: 'PHC Amirza casualty holds emergency Anti-Snake Venom (ASV) vials 24/7. Never delay hospital transit for local remedies.',
    dos: [
      'Keep the patient calm and completely still. Movement causes venom to circulate faster.',
      'Immobilize the bitten limb using a splint or sling, just like a bone fracture.',
      'Remove rings, bangles, tight clothing, or watches before swelling starts.',
      'Immediately arrange 108 ambulance transport to PHC Amirza casualty ward.'
    ],
    donts: [
      'DO NOT tie tight rope or tourniquets (causes gangrene and tissue death).',
      'DO NOT cut the wound, slash with razor, or attempt to suck out venom.',
      'DO NOT apply ice, herbal pastes, cow dung, or electrical shocks.',
      'DO NOT give the victim alcohol, painkiller aspirins, or traditional quack remedies.'
    ]
  },
  {
    id: 'ors',
    category: 'emergency',
    categoryName: '💧 Dehydration & Diarrhoea',
    badgeClass: 'badge-treatment',
    icon: '💧',
    title: 'ORS Preparation & Child Diarrhoea Management',
    subtitle: 'Prevent fatal dehydration in infants and elders through prompt Oral Rehydration Salt therapy.',
    emergencyNotice: 'Free ORS packets and Zinc 20mg dispersible tablets are available at PHC Amirza and all sub-centre ASHA workers.',
    dos: [
      'Dissolve exactly ONE full packet of ORS in 1 Litre of clean, boiled and cooled drinking water.',
      'Mix thoroughly until powder completely dissolves into a clear solution.',
      'Give 1/2 to 1 cup after every loose watery stool for young children; 1 to 2 cups for adults.',
      'Give Zinc tablets for 14 continuous days to rebuild intestine lining and prevent recurrence.'
    ],
    donts: [
      'DO NOT boil the ORS solution after preparing it with water.',
      'DO NOT keep prepared ORS liquid for more than 24 hours; discard and prepare fresh.',
      'DO NOT stop breastfeeding or withhold food from a child having loose motions.',
      'DO NOT mix ORS into milk, tea, carbonated drinks, or sweetened fruit juices.'
    ]
  },
  {
    id: 'malaria',
    category: 'seasonal',
    categoryName: '🦟 Monsoon Vector Control',
    badgeClass: 'badge-prevention',
    icon: '🦟',
    title: 'Malaria & Dengue Monsoon Advisory',
    subtitle: 'Gadchiroli forest belt is prone to Plasmodium falciparum. Early blood slide testing cures malaria.',
    emergencyNotice: 'Get tested for malaria within 24 hours of fever onset. Free Rapid Diagnostic Kits (RDK) at PHC Amirza.',
    dos: [
      'Sleep under Long-Lasting Insecticidal Nets (LLIN) every night, especially pregnant women and children.',
      'Empty and dry all water coolers, pots, tyres, and discarded coconut shells every Sunday.',
      'Report any fever with chills to the nearest ASHA worker or PHC for immediate blood slide testing.',
      'Complete the full 3-day ACT / Chloroquine course prescribed by the PHC medical officer.'
    ],
    donts: [
      'DO NOT ignore high fevers with shivering or body ache as "simple fatigue".',
      'DO NOT let rain water stagnate in flower pots, construction pits, or cattle troughs.',
      'DO NOT take self-medication over the counter without a confirmatory malaria test.',
      'DO NOT wash LLIN mosquito nets in running rivers or with harsh bleaching chemicals.'
    ]
  },
  {
    id: 'maternal',
    category: 'maternal',
    categoryName: '🤰 Maternal Health & Nutrition',
    badgeClass: 'badge-vaccination',
    icon: '🤰',
    title: 'Safe Motherhood (ANC) & High-Risk Warning Signs',
    subtitle: 'Free antenatal checkups, Iron-Folic Acid tablets, and 24/7 institutional delivery at PHC Amirza.',
    emergencyNotice: 'Under the JSY / JSSK scheme, delivery, food, medicines, and 102 ambulance transport are 100% free.',
    dos: [
      'Attend at least 4 Antenatal Check-up (ANC) visits during pregnancy at PHC Amirza.',
      'Consume 180 Iron-Folic Acid (IFA) tablets + Calcium tablets daily from the 2nd trimester.',
      'Identify 102 Janani Shishu ambulance number and save it on family mobile phones.',
      'Eat nutrient-dense local foods: green leafy vegetables, drumstick leaves, dal, milk, and eggs.'
    ],
    donts: [
      'DO NOT attempt home deliveries in the village; always opt for safe PHC institutional birth.',
      'DO NOT take IFA iron tablets on an empty stomach or with hot tea (takes with lemon/water).',
      'DO NOT ignore warning signs: swelling of hands/face, severe headache, bleeding, or reduced fetal movement.',
      'DO NOT skip the Tetanus & adult Diphtheria (Td) immunization doses.'
    ]
  },
  {
    id: 'heatstroke',
    category: 'seasonal',
    categoryName: '☀️ Summer Health Advisory',
    badgeClass: 'badge-prevention',
    icon: '☀️',
    title: 'Heatstroke Prevention & Summer Hydration',
    subtitle: 'Summer temperatures in Gadchiroli exceed 45°C. Recognize warning signs early.',
    emergencyNotice: 'For unresponsiveness, confusion, or cessation of sweating, call 108 immediately and shift patient to shade.',
    dos: [
      'Drink 3–4 litres of clean water, butter-milk (taak), or lemon water daily even when not thirsty.',
      'Cover your head with a white cotton cloth or cap when working in fields.',
      'Cool down heat-affected individuals by sponging with tap water and fanning continuously.',
      'Keep livestock and pets tethered under shade with fresh water troughs.'
    ],
    donts: [
      'DO NOT step out into direct harsh sun between 12:00 PM and 3:30 PM if avoidable.',
      'DO NOT consume excessive dark tea or alcohol in high heat (increases dehydration).',
      'DO NOT leave children or elderly unattended inside parked or closed metal vehicles.',
      'DO NOT administer oral liquids to a person who is drowsy or unconscious.'
    ]
  }
]

export default function HealthEducation({ lang = 'en', t }) {
  const [activeFilter, setActiveFilter] = useState('all')
  const [expandedId, setExpandedId] = useState('snakebite')
  const [searchQuery, setSearchQuery] = useState('')

  const filteredGuides = HEALTH_GUIDES.filter((guide) => {
    const matchesFilter = activeFilter === 'all' || guide.category === activeFilter
    const matchesSearch =
      searchQuery.trim() === '' ||
      guide.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      guide.subtitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
      guide.dos.some((d) => d.toLowerCase().includes(searchQuery.toLowerCase()))
    return matchesFilter && matchesSearch
  })

  return (
    <section id="health-education" className="section-health-education">
      <div className="section-heading-row">
        <div>
          <span className="eyebrow">{t?.eduSub || 'Health Education Library'}</span>
          <h2>{t?.eduTitle || 'Rural Health Advisory & Emergency First Aid'}</h2>
          <p className="section-subtitle">
            {t?.eduDesc || 'Actionable first-aid protocols and preventive healthcare advice tailored for rural families in Gadchiroli.'}
          </p>
        </div>

        {/* Search within guides */}
        <div className="edu-search-box">
          <input
            type="text"
            placeholder="Search guides (e.g., snakebite, ORS, malaria)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="edu-search-input"
          />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="edu-filter-chips">
        <button
          type="button"
          className={`chip ${activeFilter === 'all' ? 'active' : ''}`}
          onClick={() => setActiveFilter('all')}
        >
          {t?.filterAll || 'All Guides'}
        </button>
        <button
          type="button"
          className={`chip ${activeFilter === 'emergency' ? 'active' : ''}`}
          onClick={() => setActiveFilter('emergency')}
        >
          {t?.filterEmergency || '🚨 Emergency First Aid'}
        </button>
        <button
          type="button"
          className={`chip ${activeFilter === 'maternal' ? 'active' : ''}`}
          onClick={() => setActiveFilter('maternal')}
        >
          {t?.filterMaternal || '🤰 Maternal & Child'}
        </button>
        <button
          type="button"
          className={`chip ${activeFilter === 'seasonal' ? 'active' : ''}`}
          onClick={() => setActiveFilter('seasonal')}
        >
          {t?.filterSeasonal || '🦟 Seasonal Illness'}
        </button>
      </div>

      {/* Guide Cards Accordion / Grid */}
      <div className="edu-guides-grid">
        {filteredGuides.map((guide) => {
          const isExpanded = expandedId === guide.id
          return (
            <article className={`edu-guide-card ${isExpanded ? 'expanded' : ''}`} key={guide.id}>
              <div
                className="guide-card-header"
                onClick={() => setExpandedId(isExpanded ? null : guide.id)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => e.key === 'Enter' && setExpandedId(isExpanded ? null : guide.id)}
              >
                <div className="guide-icon-pill">{guide.icon}</div>
                <div className="guide-header-text">
                  <span className={`guide-cat-badge ${guide.badgeClass}`}>{guide.categoryName}</span>
                  <h3>{guide.title}</h3>
                  <p>{guide.subtitle}</p>
                </div>
                <button
                  type="button"
                  className="guide-toggle-btn"
                  aria-expanded={isExpanded}
                  title={isExpanded ? 'Collapse guide' : 'Read full protocol'}
                >
                  {isExpanded ? '▲' : '▼'}
                </button>
              </div>

              {isExpanded && (
                <div className="guide-expanded-content">
                  {guide.emergencyNotice && (
                    <div className="guide-facility-notice">
                      <span className="notice-icon">🏥</span>
                      <div>
                        <strong>PHC Amirza Preparedness:</strong> {guide.emergencyNotice}
                      </div>
                    </div>
                  )}

                  <div className="dos-donts-container">
                    <div className="dos-column">
                      <div className="col-header green">
                        <span>✓</span>
                        <h4>WHAT TO DO (करावे)</h4>
                      </div>
                      <ul>
                        {guide.dos.map((item, idx) => (
                          <li key={idx}>
                            <span className="item-bullet green">✓</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="donts-column">
                      <div className="col-header red">
                        <span>✕</span>
                        <h4>WHAT NOT TO DO (कदापि करू नका)</h4>
                      </div>
                      <ul>
                        {guide.donts.map((item, idx) => (
                          <li key={idx}>
                            <span className="item-bullet red">✕</span>
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              )}
            </article>
          )
        })}
      </div>
    </section>
  )
}
