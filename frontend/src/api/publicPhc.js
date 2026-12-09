export async function getPublicPhcProfile() {
  const response = await fetch('/api/public/phc')
  if (!response.ok) throw new Error('Could not load PHC information.')
  return response.json()
}
