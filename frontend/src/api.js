const MESSAGES = {
  400: 'Champs invalides.',
  401: 'Numéro ou PIN incorrect.',
  403: 'Compte suspendu.',
  409: 'Ce numéro est déjà inscrit.',
  429: 'Trop d’essais, réessaie dans 15 minutes.',
}

const TOKEN_KEY = 'token'

export function getToken() {
  try { return localStorage.getItem(TOKEN_KEY) } catch { return null }
}

function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch { /* stockage indisponible : on continue sans */ }
}

async function request(url, { method = 'GET', data } = {}) {
  const token = getToken()
  const headers = {}
  if (data) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(url, { method, headers, body: data && JSON.stringify(data) })
  if (!res.ok) {
    const err = new Error(MESSAGES[res.status] || 'Erreur serveur.')
    err.status = res.status
    throw err
  }
  return res.json()
}

// On efface l'ancien jeton avant : un jeton expiré envoyé à /login ferait échouer la connexion
async function authenticate(url, data) {
  setToken(null)
  const { token, user } = await request(url, { method: 'POST', data })
  setToken(token)
  return user
}

export const register = (data) => authenticate('/api/auth/register', data)
export const login = (data) => authenticate('/api/auth/login', data)
export const me = () => request('/api/auth/me')
export const logout = () => setToken(null)