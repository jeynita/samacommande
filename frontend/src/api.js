const MESSAGES = {
  400: 'Champs invalides.',
  401: 'Numéro ou PIN incorrect.',
  403: 'Compte suspendu.',
  409: 'Ce numéro est déjà inscrit.',
  429: 'Trop d’essais, réessaie dans 15 minutes.',
}

async function post(url, data) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  })
  if (!res.ok) throw new Error(MESSAGES[res.status] || 'Erreur serveur.')
  return res.json()
}

export const register = (data) => post('/api/auth/register', data)
export const login = (data) => post('/api/auth/login', data)