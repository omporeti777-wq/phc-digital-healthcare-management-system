export const INITIAL_DOCTORS = [
  {
    id: 'dr-meshram',
    name: 'Dr. Rajesh Meshram',
    designation: 'Chief Medical Officer (In-Charge)',
    qualification: 'MBBS, DCH (Diploma in Child Health)',
    registrationNo: 'MMC-2012/04/1042',
    department: 'General Medicine',
    room: 'OPD Room 01 (Ground Floor)',
    timings: 'Mon–Sat: 9:00 AM – 1:00 PM',
    status: 'On Duty Today',
    statusType: 'duty-active',
    experience: '12 Years Clinical Service',
    languages: 'Marathi, Hindi, English, Gondi',
    avatarBg: '#e6f4ea',
    avatarColor: '#137333',
    icon: '👨‍⚕️'
  },
  {
    id: 'dr-patil',
    name: 'Dr. Snehal Patil',
    designation: 'Medical Officer (Maternal & Child Health)',
    qualification: 'MBBS, DGO (Obstetrics & Gynecology)',
    registrationNo: 'MMC-2016/08/2419',
    department: 'Maternal Care',
    room: 'OPD Room 03 (Maternity Wing)',
    timings: 'Mon–Sat: 9:30 AM – 2:30 PM',
    status: 'On Duty Today',
    statusType: 'duty-active',
    experience: '8 Years Maternal Care',
    languages: 'Marathi, Hindi, English',
    avatarBg: '#fce8e6',
    avatarColor: '#c5221f',
    icon: '👩‍⚕️'
  },
  {
    id: 'dr-gedam',
    name: 'Dr. Amit Gedam',
    designation: 'AYUSH Medical Officer',
    qualification: 'BAMS (Ayurveda Medicine & Surgery)',
    registrationNo: 'MCIM-2018/11/4902',
    department: 'AYUSH',
    room: 'OPD Room 02 (AYUSH Wing)',
    timings: 'Mon–Sat: 11:00 AM – 4:00 PM',
    status: 'Available Today',
    statusType: 'duty-normal',
    experience: '6 Years Rural Practice',
    languages: 'Marathi, Hindi, Gondi',
    avatarBg: '#e8f0fe',
    avatarColor: '#1a73e8',
    icon: '🌿'
  },
  {
    id: 'dr-wankhede',
    name: 'Dr. Priya Wankhede',
    designation: 'Dental Surgeon & Oral Health',
    qualification: 'BDS (Dental Surgery)',
    registrationNo: 'MSDC-2019/02/7811',
    department: 'Dental',
    room: 'Dental Clinic Room 04',
    timings: 'Tue, Thu, Sat: 10:00 AM – 3:00 PM',
    status: 'Tue / Thu / Sat',
    statusType: 'duty-scheduled',
    experience: '5 Years Dental Surgery',
    languages: 'Marathi, Hindi, English',
    avatarBg: '#fef7e0',
    avatarColor: '#b06000',
    icon: '🦷'
  }
]

const STORAGE_KEY = 'phcAdminDoctors'

export const getDoctors = async () => {
  // 1. Try backend API
  try {
    const res = await fetch('/api/doctors')
    if (res.ok) {
      const data = await res.json()
      if (data && data.length > 0) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data))
        return data
      }
    }
  } catch (err) {
    // Ignore and fallback to local
  }

  // 2. Fallback to localStorage or INITIAL_DOCTORS
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved) {
    try {
      const parsed = JSON.parse(saved)
      if (Array.isArray(parsed) && parsed.length > 0) return parsed
    } catch (e) {
      // Parse error, reset to initial
    }
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_DOCTORS))
  return INITIAL_DOCTORS
}

export const createDoctor = async (doctorData) => {
  const newDoctor = {
    ...doctorData,
    id: doctorData.id || `dr-${Date.now()}`,
    statusType: doctorData.status === 'On Duty Today' ? 'duty-active' : 'duty-normal',
    avatarBg: doctorData.avatarBg || '#e8f4ec',
    avatarColor: doctorData.avatarColor || '#156b5a',
    icon: doctorData.icon || '👨‍⚕️'
  }

  try {
    const res = await fetch('/api/doctors', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newDoctor)
    })
    if (res.ok) {
      const saved = await res.json()
      updateLocalList(saved, 'add')
      return saved
    }
  } catch (err) {
    // Fallback local save
  }

  updateLocalList(newDoctor, 'add')
  return newDoctor
}

export const updateDoctor = async (id, updatedFields) => {
  const updatedDoctor = {
    ...updatedFields,
    id,
    statusType: updatedFields.status === 'On Duty Today' ? 'duty-active' : 'duty-normal'
  }

  try {
    const res = await fetch(`/api/doctors/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updatedDoctor)
    })
    if (res.ok) {
      const saved = await res.json()
      updateLocalList(saved, 'update')
      return saved
    }
  } catch (err) {
    // Fallback local update
  }

  updateLocalList(updatedDoctor, 'update')
  return updatedDoctor
}

export const deleteDoctor = async (id) => {
  try {
    const res = await fetch(`/api/doctors/${id}`, { method: 'DELETE' })
    if (res.ok) {
      updateLocalList({ id }, 'delete')
      return true
    }
  } catch (err) {
    // Fallback local delete
  }

  updateLocalList({ id }, 'delete')
  return true
}

export const toggleDoctorDuty = async (id) => {
  const doctors = await getDoctors()
  const doctor = doctors.find((d) => d.id === id)
  if (!doctor) return null

  const isCurrentlyOnDuty = doctor.status === 'On Duty Today'
  const newStatus = isCurrentlyOnDuty ? 'Available' : 'On Duty Today'
  const newStatusType = isCurrentlyOnDuty ? 'duty-normal' : 'duty-active'

  const updated = {
    ...doctor,
    status: newStatus,
    statusType: newStatusType
  }

  return await updateDoctor(id, updated)
}

function updateLocalList(item, action) {
  let list = []
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    list = saved ? JSON.parse(saved) : [...INITIAL_DOCTORS]
  } catch {
    list = [...INITIAL_DOCTORS]
  }

  if (action === 'add') {
    list = [item, ...list]
  } else if (action === 'update') {
    list = list.map((doc) => (doc.id === item.id ? { ...doc, ...item } : doc))
  } else if (action === 'delete') {
    list = list.filter((doc) => doc.id !== item.id)
  }

  localStorage.setItem(STORAGE_KEY, JSON.stringify(list))
  // Dispatch custom window event so all open views synchronize immediately
  window.dispatchEvent(new Event('phcDoctorsUpdated'))
}
