async function get(path) {
  const response = await fetch(`/api/public/${path}`)
  if (!response.ok) throw new Error('Could not load community health information.')
  return response.json()
}
export const getAlerts = () => get('alerts')
export const getMetrics = () => get('metrics')
export const searchMedicines = (query = '') => get(`medicines?query=${encodeURIComponent(query)}`)
export const getEmergency = () => get('emergency')
