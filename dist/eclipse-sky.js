/* VDNKh adaptation of eclipse-web / eclipse-sky.js. The corona, rays and star
   field are painted on resize or a light change only. Motion uses the same
   visibility and reduced-motion state as the festival's atmosphere. */
(() => {
  if (!window.customElements || customElements.get('eclipse-sky')) return
  const {sin, cos, PI, min, max} = Math
  const tau = 2 * PI
  const modes = [
    ['day', 'День', 'День', '<circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4.2 4.2l2.1 2.1m11.4 11.4 2.1 2.1m0-15.6-2.1 2.1M6.3 17.7l-2.1 2.1"/>'],
    ['sunset', 'Закат', 'Закат', '<path d="M2 17h20M6 21h12M6 14a6 6 0 1 1 12 0M12 2v2M2 6l2 2m18-2-2 2M1 13h1.5M23 13h-1.5"/>'],
    ['evening', 'Вечер', 'Вечерняя подсветка ВДНХ', '<path d="M21 14.2A9.4 9.4 0 0 1 9.8 3a9.4 9.4 0 1 0 11.2 11.2ZM17.5 2v6m-3-3h6"/>']
  ]

  function draw(canvas, size, mode) {
    const g = canvas.getContext('2d')
    if (!g || !size) return
    const w = size * 1.4, h = size * .62
    const budget = matchMedia('(pointer:coarse), (max-width:740px)').matches ? 115000 : 440000
    const ratio = min(devicePixelRatio || 1, 1.5, Math.sqrt(budget / (w * h)))
    canvas.width = Math.floor(w * ratio)
    canvas.height = Math.floor(h * ratio)
    g.setTransform(canvas.width/w, 0, 0, canvas.height/h, 0, 0)

    // Reuse the original deterministic distribution so switching modes and
    // rotating the device do not reshuffle the sky.
    let seed = 453
    function random() {
      seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
      return seed / 4294967296
    }
    function disc(x, y, r, fill) {
      g.beginPath()
      g.arc(x, y, r, 0, tau)
      g.fillStyle = fill
      g.fill()
    }
    function glow(x, y, r, stops) {
      const gradient = g.createRadialGradient(x, y, 0, x, y, r)
      for (const [offset, color] of stops) gradient.addColorStop(offset, color)
      disc(x, y, r, gradient)
    }
    function sparkle(x, y, r, fill) {
      g.save()
      g.translate(x, y)
      g.scale(r, r)
      g.fillStyle = fill
      g.beginPath()
      g.moveTo(0, -1.35)
      g.quadraticCurveTo(.055, -.06, 1, 0)
      g.quadraticCurveTo(.055, .06, 0, 1.35)
      g.quadraticCurveTo(-.055, .06, -1, 0)
      g.quadraticCurveTo(-.055, -.06, 0, -1.35)
      g.fill()
      g.restore()
    }
    const evening = mode === 'evening', sunset = mode === 'sunset'
    const count = evening ? 320 : sunset ? 70 : 42
    const scale = min(1.1, size / 640)
    for (let i = 0; i < count; i++) {
      const a = random(), b = random(), strength = random() ** 5, phase = random() * tau
      if (a < .14 || (b > .5 && a > .16 && a < .84)) continue
      const x = w * a, y = h * b
      g.globalAlpha = (.56 + .38*cos(phase)) * min(1, b*8, (1-b)*8, (a-.14)*8, (1-a)*7)
      if (strength > .87) sparkle(x, y, (3 + strength*2) * scale, '#fff9d4')
      else disc(x, y, (.65 + 1.3*strength) * scale, evening ? '#e4f7ff' : '#f6ffc3')
    }

    // A distant sun, an amber corona and the thin evening crescent share
    // the upper right pocket outside the rotating silhouette.
    const r = size * (evening ? .037 : sunset ? .048 : .011)
    g.globalAlpha = 1
    g.translate((sunset ? 1.046 : .997) * size, (sunset ? .295 : .25) * size)
    if (evening) {
      glow(0, 0, r*4.6, [[0,'#c3fdffad'],[.28,'#78d6ff46'],[1,'#36cfff00']])
      glow(0, 0, r, [[0,'#d9f4ff'],[.88,'#e2faff'],[1,'#ffffff']])
      glow(-.39*r, -.24*r, 1.09*r, [[0,'#103345'],[.82,'#154054'],[1,'#2b596b']])
      return
    }

    glow(0, 0, r*(sunset ? 4 : 15), [[0,sunset ? '#ffb649db' : '#ebff8aa6'],
      [.38,sunset ? '#fb6f399e' : '#e5ff6d42'],[1,'#ffcc4800']])
    glow(0, 0, r*1.52, [[0,'#fff7bd'],[.63,'#ffd071d9'],[.69,'#ffcd52a3'],[1,'#ff863300']])
    for (let i = 0; i < 260; i++) {
      const a = random()*tau, len = random()**3, b = random()*tau
      const long = r * (1 + (.055 + len*(sunset ? 1.25 : 5))*(.9 + .26*sin(b)))
      g.strokeStyle = 'rgba(255,226,148,' + (.052 + .04*sin(b)) + ')'
      g.lineWidth = (.55 + 1.4*random()) * scale
      g.beginPath()
      g.moveTo(.99*r*cos(a), .99*r*sin(a))
      g.lineTo(long*cos(a), long*sin(a))
      g.stroke()
    }
    glow(0, 0, r, [[0,'#fffdd0'],[.84,'#ffdc88'],[.97,'#ffda73'],[1,'#fffef3']])
    if (sunset) {
      glow(-.09*r, .055*r, .961*r, [[0,'#ad463a'],[.76,'#b24938'],[.94,'#d06032'],[1,'#f78c3b']])
    }
    glow(.87*r, -.35*r, r*1.3, [[0,'#fffdea'],[.1,'#fffab0db'],[.36,'#ffce547a'],[1,'#ffbb2300']])
    sparkle(.87*r, -.35*r, r*(sunset ? .24 : 1.6), '#fffbea')
    // A small diffraction star across the corona, opposite the primary light.
    const shift = sunset ? .84 : 1.4, radius = sunset ? .36 : 1.22
    glow(-shift*r, .61*shift*r, 2.6*radius*r, [[0,'#fffee9'],[.23,'#fff5aab0'],[1,'#ffe18800']])
    g.rotate(-.55)
    sparkle(-shift*r*1.17, 0, radius*r*1.36, '#fffbea')
  }

  // World positions in art/island.cpp. The width is a fraction of the
  // model's width. Distant path lamps fade behind the buildings.
  const lights = [
    ['spire', -13.12, 10.26, 2.03, .079],
    ['tower', -13.12, 3.4, 2.03, .185],
    ['dome', -4.31, 11.14, -17.78, .166],
    ['tower', -3.08, 2, -10.27, .156],
    ['vostok', 2.55, 5.87, -3.33, .129],
    ['glass', 10.8, 3.58, -8.95, .203],
    ['water', -4.4, 1.58, 10.45, .22],
    ['water', 2.5, .5, -3.5, .225],
    ...[[-18.41,11.9],[-16.82,6.62],[-13.93,16.62],[-4.67,21.43],[1.25,13.94],
      [-9.6,-3.02],[-7.48,-8.61],[1.82,-11.04],[5.42,-10.12],[21.37,4.07],
      [16.12,13.28],[12.97,17.78],[4.11,5.69],[-1.62,22.63]]
      .map(([x,z]) => ['lamp',x,3.89,z,.05])
  ]

  class EclipseSky extends HTMLElement {
    connectedCallback() {
      const mast = this.closest('.masthead')
      if (!mast) return
      const island = mast.querySelector('.island')
      const model = mast.querySelector('.model')
      const picker = mast.querySelector('[data-light-picker]')
      if (!island || !picker || !model) return
      this.canvas = document.createElement('canvas')
      this.replaceChildren(this.canvas)
      this.field = document.createElement('div')
      this.field.className = 'vd-illumination'
      this.field.setAttribute('aria-hidden', 'true')
      this.sources = lights.map(([type, x, y, z, width]) => {
        const el = document.createElement('i')
        el.className = 'vd-' + type
        el.style.width = width*100 + '%'
        this.field.append(el)
        return {el, type, x, y, z, width}
      })
      model.append(this.field)
      picker.setAttribute('role', 'radiogroup')
      picker.setAttribute('aria-label', 'Освещение острова ВДНХ')
      picker.innerHTML = modes.map(([mode, text, label, icon]) =>
        `<label title="${label}">
          <input type="radio" name="island-light" value="${mode}" aria-label="${label}" autocomplete="off">
          <span aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8">${icon}</svg><b>${text}</b></span>
        </label>`).join('')
      const apply = mode => {
        this.mode = mast.dataset.light = mode
        draw(this.canvas, this.size, mode)
        this.position(this.angle || 0)
      }
      picker.querySelector('input').checked = true
      picker.onchange = e => apply(e.target.value)
      this.picker = picker
      const place = () => {
        const box = island.getBoundingClientRect(), parent = mast.getBoundingClientRect()
        this.style.left = box.left - parent.left - .2*box.width + 'px'
        this.style.top = box.top - parent.top - .2*box.width + 'px'
        if (this.size === box.width) return
        this.size = box.width
        this.style.width = box.width * 1.4 + 'px'
        this.style.height = box.width * .62 + 'px'
        if (this.mode) draw(this.canvas, this.size, this.mode)
      }
      place()
      apply('day')
      if (window.ResizeObserver) {
        this.layout = new ResizeObserver(place)
        this.layout.observe(island)
        this.layout.observe(mast)
      } else {
        this.place = place
        window.addEventListener('resize', place)
      }
    }

    disconnectedCallback() {
      this.layout?.disconnect()
      if (this.place) window.removeEventListener('resize', this.place)
      this.field?.remove()
      if (this.picker) this.picker.onchange = null
    }

    // Called by the existing video/gesture projection. No animation loop,
    // video sampling, new decoder or per-frame canvas allocation.
    position(degrees) {
      this.angle = degrees
      if (!this.mode || this.mode === 'day') return
      const a = degrees*PI/180, c = cos(a), s = sin(a)
      for (const {el, type, x, y, z, width} of this.sources) {
        const depth = z*c - x*s
        const left = .5 + (x*c + z*s)/51.6
        const top = .613 - (y*cos(.344) - depth*sin(.344))/(51.6*.75)
        const dx = left/width*100 - 50, dy = top*.75/width*100 - 50
        el.style.transform = 'translate(' + dx + '%, ' + dy + '%)'
        if (type === 'lamp') el.style.opacity = min(1, max(0, (depth + 3)/5))
      }
    }
  }
  customElements.define('eclipse-sky', EclipseSky)
})()
