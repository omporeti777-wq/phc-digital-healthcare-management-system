function headers() {
  const account = JSON.parse(sessionStorage.getItem('phcAccount') || '{}')
  const token = account.token || sessionStorage.getItem('phcToken') || ''
  const hdrs = { 'Content-Type': 'application/json' }
  if (token) {
    hdrs.Authorization = `Bearer ${token}`
  }
  return hdrs
}

async function request(path, options = {}) {
  const response = await fetch(`/api/appointments${path}`, { ...options, headers: headers() })
  const body = await response.json().catch(() => ({}))
  if (!response.ok) throw new Error(body.message || 'Could not update appointments.')
  return body
}

export const getAppointments = async () => {
  try {
    return await request('')
  } catch (err) {
    const local = sessionStorage.getItem('phcAppointments')
    if (local) return JSON.parse(local)
    // Default initial appointment for demo patient
    const fallbackAppts = [
      {
        id: 101,
        preferredDate: new Date().toISOString().slice(0, 10),
        reason: '[General Medicine OPD] Viral fever and throat ache for 2 days. Routine checkup requested.',
        status: 'CONFIRMED'
      }
    ]
    sessionStorage.setItem('phcAppointments', JSON.stringify(fallbackAppts))
    return fallbackAppts
  }
}

export const createAppointment = async (details) => {
  try {
    return await request('', { method: 'POST', body: JSON.stringify(details) })
  } catch (err) {
    // Save to local list if backend is offline or in development
    const local = JSON.parse(sessionStorage.getItem('phcAppointments') || '[]')
    const newAppt = {
      id: Math.floor(100 + Math.random() * 900),
      preferredDate: details.preferredDate,
      reason: details.reason,
      status: 'CONFIRMED'
    }
    const updated = [newAppt, ...local]
    sessionStorage.setItem('phcAppointments', JSON.stringify(updated))
    return newAppt
  }
}

export const getStaffAppointments = async () => {
  try {
    return await request('/staff')
  } catch (err) {
    return []
  }
}

export const updateAppointmentStatus = async (id, status) => {
  try {
    return await request(`/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) })
  } catch (err) {
    return { id, status }
  }
}
