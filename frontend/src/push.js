import { getPushKey, savePushSubscription } from './api'

export const pushSupported = () =>
  'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window

const toBytes = (text) => {
  const base = text.replace(/-/g, '+').replace(/_/g, '/')
  return Uint8Array.from(atob(base + '='.repeat((4 - (base.length % 4)) % 4)), (c) => c.charCodeAt(0))
}

export async function subscribe(key) {
  const registration = await navigator.serviceWorker.ready
  const subscription = await registration.pushManager.getSubscription()
    || await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: toBytes(key) })
  const { endpoint, keys } = subscription.toJSON()
  await savePushSubscription({ endpoint, p256dh: keys.p256dh, auth: keys.auth })
}

export const loadKey = () => getPushKey().then((data) => data.key)

export async function unsubscribe() {
  if (!pushSupported()) return
  try {
    const registration = await navigator.serviceWorker.getRegistration()
    const subscription = await registration?.pushManager.getSubscription()
    await subscription?.unsubscribe()
  } catch {
    // rien a faire : l'abonnement expirera
  }
}
