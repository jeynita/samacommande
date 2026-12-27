import { unsubscribe } from './push'

const MESSAGES = {
  400: 'Champs invalides.',
  401: 'Session expirée. Reconnecte-toi.',
  403: 'Accès refusé.',
  409: 'Cette action est actuellement impossible.',
  429: 'Trop de tentatives. Réessaie plus tard.',
}

const TOKEN_KEY = 'token'

export function getToken() {
  try { return localStorage.getItem(TOKEN_KEY) } catch { return null }
}

function setToken(token) {
  try {
    if (token) localStorage.setItem(TOKEN_KEY, token)
    else localStorage.removeItem(TOKEN_KEY)
  } catch {}
}

async function request(url, { method = 'GET', data } = {}) {
  const token = getToken()
  const headers = {}

  if (data) headers['Content-Type'] = 'application/json'
  if (token) headers.Authorization = `Bearer ${token}`

  const res = await fetch(url, {
    method,
    headers,
    body: data ? JSON.stringify(data) : undefined,
  })

  if (!res.ok) {
    let message = MESSAGES[res.status] || 'Une erreur est survenue.'

    try {
      const body = await res.json()
      if (body.message) message = body.message
      else if (body.detail) message = body.detail
    } catch {}

    const error = new Error(message)
    error.status = res.status
    throw error
  }

  if (res.status === 204) return null
  return res.json()
}

async function authenticate(url, data) {
  setToken(null)
  const { token, user } = await request(url, { method: 'POST', data })
  setToken(token)
  return user
}

export const register = (data) => authenticate('/api/auth/register', data)
export const login = (data) => authenticate('/api/auth/login', data)
export const me = () => request('/api/auth/me')
export const logout = () => {
  setToken(null)
  unsubscribe()
  window.caches?.delete('sama-data')
}

export const getShops = () => request('/api/shops')
export const getProducts = (shopId) => request(`/api/shops/${shopId}/products`)

export const getTrips = () => request('/api/trips')
export const createOrder = (data) => request('/api/orders', {
  method: 'POST',
  data,
})
export const getMyOrders = () => request('/api/orders/me')
export const getCourierOrders = () => request('/api/orders/courier')
export const confirmOrderPayment = (orderId) => request(`/api/orders/${orderId}/confirm-payment`, {
  method: 'POST',
})
export const getMyCourierProfile = () => request('/api/courier/me')
export const createTrip = (data) => request('/api/trips', {
  method: 'POST',
  data,
})

const orderAction = (action) => (orderId) =>
  request(`/api/orders/${orderId}/${action}`, { method: 'POST' })

export const cancelOrder = orderAction('cancel')
export const startDelivery = orderAction('start-delivery')
export const markDelivered = orderAction('delivered')

export const applyCourier = (data) => request('/api/courier/applications', {
  method: 'POST',
  data,
})
export const getPaymentMethods = (id) => request(`/api/courier/${id}/payment-methods`)

export const getPendingCouriers = () => request('/api/admin/couriers/pending')
export const reviewCourier = (userId, action) =>
  request(`/api/admin/couriers/${userId}/${action}`, { method: 'POST' })

export async function uploadPhoto(kind, id, blob) {
  const res = await fetch(`/api/admin/photos/${kind}/${id}`, {
    method: 'POST',
    headers: { 'Content-Type': 'image/jpeg', Authorization: `Bearer ${getToken()}` },
    body: blob,
  })
  if (!res.ok) throw new Error('Envoi refus\u00e9.')
}

export const closeTrip = (id) => request(`/api/trips/${id}/close`, { method: 'POST' })

export async function sendFeedback(message) {
  const res = await fetch('/api/feedback', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${getToken()}` },
    body: JSON.stringify({ message }),
  })
  if (!res.ok) throw new Error('Envoi impossible.')
}

export async function getFeedback() {
  const res = await fetch('/api/admin/feedback', {
    headers: { Authorization: `Bearer ${getToken()}` },
  })
  if (!res.ok) throw new Error('Lecture impossible.')
  return res.json()
}

export const getCatalog = () => request('/api/admin/catalog')

export const saveShop = ({ id, ...data }) =>
  request(id ? `/api/admin/shops/${id}` : '/api/admin/shops', { method: id ? 'PUT' : 'POST', data })

export const saveProduct = (shopId, { id, name, price, available }) =>
  request(id ? `/api/admin/products/${id}` : `/api/admin/shops/${shopId}/products`,
    { method: id ? 'PUT' : 'POST', data: { name, price, available } })

export const getPushKey = () => request('/api/push/key')
export const savePushSubscription = (data) =>
  request('/api/push/subscriptions', { method: 'POST', data })

export const getTripAlerts = () => request('/api/push/trip-alerts')
export const setTripAlerts = (on) => request('/api/push/trip-alerts', { method: on ? 'POST' : 'DELETE' })
