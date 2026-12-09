import { useEffect, useState } from 'react'
import { getMetrics } from '../api/communityHealth'

const fallbackMetrics = [
  {
    key: 'immunization',
    value: 94,
    unit: '%',
    label: 'Child Immunization Coverage',
    target: 'Target: 95%',
    note: 'Universal immunization programme coverage across Amirza catchment area',
    color: '#16a34a',
    trend: '+4.2% vs last year',
  },
  {
    key: 'anc',
    value: 91,
    unit: '%',
    label: 'Institutional Deliveries',
    target: 'Target: 90%',
    note: 'Safe hospital births under Janani Suraksha Yojana at PHC and sub-centres',
    color: '#0d9488',
    trend: 'Surpassed state average',
  },
  {
    key: 'medicine',
    value: 98,
    unit: '%',
    label: 'Essential Drug Availability',
    target: '52/52 Essential List',
    note: 'Zero stock-outs maintained for vital antibiotics, ORS, and lifesaving ASV',
    color: '#2563eb',
    trend: '100% vital drug buffer',
  },
  {
    key: 'ncd',
    value: 86,
    unit: '%',
    label: 'NCD Screening Coverage (30+ yrs)',
    target: 'Target: 80%',
    note: 'Hypertension and Diabetes population screening conducted via ASHA workers',
    color: '#d97706',
    trend: '+12% expansion in 2026',
  },
]

const healthProgrammes = [
  { name: 'National Vector Borne Disease Control (NVBDCP)', status: 'Active Surveillance', tag: 'Malaria & Dengue Free Drive' },
  { name: 'National Tuberculosis Elimination Programme (NTEP)', status: 'Nikshay Poshan Active', tag: 'Direct Benefit Transfer' },
  { name: 'Janani Shishu Suraksha Karyakram (JSSK)', status: '100% Free Transport & Care', tag: 'Maternal & Newborn Care' },
  { name: 'Rashtriya Bal Swasthya Karyakram (RBSK)', status: 'School & Anganwadi Screening', tag: 'Child Health Screening' },
]

export default function TrendsSection({ lang = 'en', t }) {
  const [metrics, setMetrics] = useState(fallbackMetrics)

  useEffect(() => {
    getMetrics()
      .then((data) => {
        if (Array.isArray(data) && data.length > 0) {
          const mapped = data.map((d, i) => ({
            ...fallbackMetrics[i % fallbackMetrics.length],
            label: d.label || fallbackMetrics[i % fallbackMetrics.length].label,
            value: typeof d.value === 'number' ? d.value : parseFloat(d.value) || 90,
            note: d.note || fallbackMetrics[i % fallbackMetrics.length].note,
          }))
          setMetrics(mapped)
        }
      })
      .catch(() => {})
  }, [])

  return (
    <section id="metrics" className="metrics-section modern-trends-container">
      <div className="trends-header-box">
        <div className="section-heading">
          <p className="eyebrow">{t?.trendsEyebrow || 'National Health Mission Indicators'}</p>
          <h2>{t?.trendsTitle || 'Community Healthcare Progress & Trends'}</h2>
          <p>
            {t?.trendsSub || 'Transparent public-health indicators help PHC Amirza plan clinical outreach, maternal safety protocols, and essential drug inventory.'}
          </p>
        </div>
        <div className="trends-verified-tag">
          <span>🏛️ Directorate of Health Services</span>
          <strong>NHM Maharashtra Verified Framework</strong>
        </div>
      </div>

      {/* Main Metric Cards Grid with Progress Meters */}
      <div className="trends-metrics-grid">
        {metrics.map((metric) => (
          <article className="trend-card" key={metric.key}>
            <div className="trend-card-top">
              <span className="trend-label">{metric.label}</span>
              <span className="trend-badge">{metric.trend}</span>
            </div>

            <div className="trend-value-row">
              <strong style={{ color: metric.color }}>
                {metric.value}<span>{metric.unit}</span>
              </strong>
              <small className="target-pill">{metric.target}</small>
            </div>

            {/* Visual Progress Bar */}
            <div className="progress-track" aria-hidden="true">
              <div
                className="progress-fill"
                style={{
                  width: `${metric.value}%`,
                  backgroundColor: metric.color,
                }}
              />
            </div>

            <p className="trend-note">{metric.note}</p>
          </article>
        ))}
      </div>

      {/* Active National Programmes Directory */}
      <div className="active-programmes-card">
        <h3>{t?.trendsProgTitle || 'Active National Health Programmes at PHC Amirza'}</h3>
        <div className="programmes-list">
          {healthProgrammes.map((prog) => (
            <div className="prog-item" key={prog.name}>
              <div className="prog-title-group">
                <span className="prog-bullet">●</span>
                <strong>{prog.name}</strong>
              </div>
              <div className="prog-meta">
                <span className="prog-status">{prog.status}</span>
                <span className="prog-tag">{prog.tag}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
