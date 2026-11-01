const inMinutes = (m) => new Date(Date.now() + m * 60_000).toISOString()

export const TRIPS = [
  { id: 1, courier: 'Moussa', room: '12B', shops: ['Chez Mo', 'Pa Lakh'], closesAt: inMinutes(25), fee: 150, orders: 3, maxOrders: 8 },
  { id: 2, courier: 'Fatou', room: '40G', shops: ['Ta Fatou'], closesAt: inMinutes(70), fee: 200, orders: 1, maxOrders: 5 },
  { id: 3, courier: 'Ibou', room: '7A', shops: ['Mere Lakh', 'Mere Ngone'], closesAt: inMinutes(8), fee: 150, orders: 6, maxOrders: 6 },
]