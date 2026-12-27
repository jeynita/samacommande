const banner = document.createElement('div')
banner.setAttribute('role', 'status')
banner.textContent = 'Hors ligne : les informations peuvent dater.'
banner.style.cssText = 'position:fixed;left:12px;right:12px;top:calc(8px + env(safe-area-inset-top,0px));z-index:100;padding:10px 14px;border-radius:14px;background:#FFC542;color:#24163F;font-weight:700;font-size:14px;text-align:center'

function update() {
  if (navigator.onLine) banner.remove()
  else document.body.append(banner)
}

window.addEventListener('online', update)
window.addEventListener('offline', update)
update()