import { useState } from 'react'

const UIP_SCHEDULE = [
  {
    id: 'birth',
    milestone: 'At Birth (जन्माच्या वेळी)',
    daysOffset: 0,
    vaccines: 'BCG, OPV Birth Dose, Hepatitis B (Birth Dose)',
    prevents: 'Severe Tuberculosis, Polio virus, Hepatitis B liver infection',
    site: 'Left upper arm (BCG), Oral drops (OPV), Anterolateral mid-thigh (Hep B)',
  },
  {
    id: '6weeks',
    milestone: '6 Weeks (६ आठवडे)',
    daysOffset: 42,
    vaccines: 'Pentavalent-1, OPV-1, Rotavirus (RVV-1), fIPV-1, PCV-1',
    prevents: 'Diphtheria, Pertussis, Tetanus, Hep B, Hib pneumonia, Diarrhoea',
    site: 'Mid-thigh injection, oral drops, fractional intradermal IPV',
  },
  {
    id: '10weeks',
    milestone: '10 Weeks (१० आठवडे)',
    daysOffset: 70,
    vaccines: 'Pentavalent-2, OPV-2, Rotavirus (RVV-2)',
    prevents: 'Diphtheria, Pertussis, Tetanus, Hib, Rotavirus dehydration',
    site: 'Mid-thigh intramuscular injection & oral drops',
  },
  {
    id: '14weeks',
    milestone: '14 Weeks (१४ आठवडे)',
    daysOffset: 98,
    vaccines: 'Pentavalent-3, OPV-3, RVV-3, fIPV-2, PCV-2',
    prevents: '5-in-1 protection, Pneumococcal pneumonia, Polio',
    site: 'Mid-thigh injection & oral drops',
  },
  {
    id: '9months',
    milestone: '9–12 Months (९-१२ महिने)',
    daysOffset: 270,
    vaccines: 'MR-1 (Measles & Rubella), JE-1, Vitamin A (1st Dose), PCV Booster',
    prevents: 'Measles, Rubella birth defects, Japanese Encephalitis, Night blindness',
    site: 'Right upper arm (MR), Left arm (JE), Oral syrup (Vit A)',
  },
  {
    id: '16months',
    milestone: '16–24 Months (१६-२४ महिने)',
    daysOffset: 485,
    vaccines: 'MR-2, DPT 1st Booster, OPV Booster, JE-2, Vitamin A (2nd Dose)',
    prevents: 'Boosts immunity against Diphtheria, Pertussis, Tetanus, Measles',
    site: 'Left upper arm & oral drops',
  },
  {
    id: '5years',
    milestone: '5–6 Years (५-६ वर्षे)',
    daysOffset: 1825,
    vaccines: 'DPT 2nd Booster',
    prevents: 'Long-term childhood protection against Whooping cough & Tetanus',
    site: 'Left upper arm (Intramuscular)',
  },
  {
    id: '10years',
    milestone: '10 & 16 Years (१० व १६ वर्षे)',
    daysOffset: 3650,
    vaccines: 'Td (Tetanus & adult Diphtheria)',
    prevents: 'Adolescent and school-age Tetanus and Diphtheria prevention',
    site: 'Upper arm (Deltoid intramuscular)',
  }
]

export default function ImmunizationTracker({ lang = 'en', t }) {
  // Default to a recent sample birth date
  const [dob, setDob] = useState(() => {
    const d = new Date()
    d.setMonth(d.getMonth() - 2)
    return d.toISOString().split('T')[0]
  })
  const [completedDoses, setCompletedDoses] = useState({ birth: true, '6weeks': true })

  const toggleCompleted = (id) => {
    setCompletedDoses((prev) => ({
      ...prev,
      [id]: !prev[id]
    }))
  }

  const calculateDueDate = (offsetDays) => {
    if (!dob) return '—'
    const birthDate = new Date(dob)
    birthDate.setDate(birthDate.getDate() + offsetDays)
    return birthDate.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    })
  }

  const getStatus = (id, offsetDays) => {
    if (completedDoses[id]) return { label: 'Completed ✓', class: 'status-completed' }
    if (!dob) return { label: 'Pending', class: 'status-pending' }

    const birthDate = new Date(dob)
    birthDate.setDate(birthDate.getDate() + offsetDays)
    const now = new Date()

    if (now > birthDate) {
      return { label: 'Due / Overdue ⚠️', class: 'status-overdue' }
    }
    return { label: 'Upcoming 📅', class: 'status-upcoming' }
  }

  return (
    <section id="immunization-calculator" className="section-immunization">
      <div className="section-heading-row">
        <div>
          <span className="eyebrow">{t?.vaccineSub || 'National Universal Immunization Programme'}</span>
          <h2>{t?.vaccineTitle || 'Child Immunization Schedule Calculator'}</h2>
          <p className="section-subtitle">
            {t?.vaccineDesc || 'Enter your child’s birth date to calculate exact vaccination dates according to Ministry of Health & Family Welfare guidelines.'}
          </p>
        </div>

        {/* DOB Input Box */}
        <div className="dob-selector-box">
          <label htmlFor="child-dob-input">
            <strong>{t?.childDobLabel || 'Child Date of Birth:'}</strong>
          </label>
          <div className="dob-input-row">
            <input
              id="child-dob-input"
              type="date"
              value={dob}
              onChange={(e) => setDob(e.target.value)}
              className="dob-date-input"
            />
            <span className="phc-session-pill">🏥 Free at PHC Every Wednesday</span>
          </div>
        </div>
      </div>

      {/* Immunization Schedule Table */}
      <div className="immunization-table-wrapper">
        <table className="immunization-table">
          <thead>
            <tr>
              <th style={{ width: '60px' }}>Mark</th>
              <th>{t?.vaccineColAge || 'Age Milestone'}</th>
              <th>{t?.vaccineColVaccine || 'Vaccines Due'}</th>
              <th>{t?.vaccineColProtects || 'Disease Protection'}</th>
              <th>{t?.vaccineColDueDate || 'Due Date'}</th>
              <th>{t?.vaccineColStatus || 'Status'}</th>
            </tr>
          </thead>
          <tbody>
            {UIP_SCHEDULE.map((item) => {
              const status = getStatus(item.id, item.daysOffset)
              const dueDate = calculateDueDate(item.daysOffset)
              const isChecked = !!completedDoses[item.id]

              return (
                <tr key={item.id} className={isChecked ? 'row-completed' : ''}>
                  <td className="cell-checkbox">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleCompleted(item.id)}
                      aria-label={`Mark ${item.milestone} completed`}
                    />
                  </td>
                  <td className="cell-milestone">
                    <strong>{item.milestone}</strong>
                  </td>
                  <td className="cell-vaccines">
                    <span className="vaccine-badge">{item.vaccines}</span>
                    <small className="cell-site">{item.site}</small>
                  </td>
                  <td className="cell-protects">
                    {item.prevents}
                  </td>
                  <td className="cell-duedate">
                    <strong>{dueDate}</strong>
                  </td>
                  <td className="cell-status">
                    <span className={`vaccine-status-pill ${status.class}`}>
                      {status.label}
                    </span>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      <div className="immunization-footer-note">
        <p>
          ℹ️ <strong>Universal Immunization Sessions:</strong> Routine child and maternal vaccinations are administered free of charge at PHC Amirza, sub-centres, and Anganwadis every <strong>Wednesday (Mamta Diwas)</strong>. Bring your MCP Card (Mamta Card) during every visit.
        </p>
      </div>
    </section>
  )
}
