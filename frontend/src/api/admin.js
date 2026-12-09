export async function getAnalytics() {
  const response = await fetch('/api/admin/analytics')

  if (!response.ok) {
    throw new Error('Could not load admin analytics.')
  }

  return response.json()
}