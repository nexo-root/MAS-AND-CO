/* La intro de la portada: EL PLANO (24/12/2026, la eligio Felipe entre cinco).
   La pagina se dibuja en lineas, como el plano de una obra, y despues se construye: el color
   sale de la linea del titulo hacia arriba y hacia abajo, y los telefonos, que estaban
   dibujados de frente, giran y se vuelven reales mientras el color les baja.

   No es parte de React. scripts/prerender.mjs la achica y la mete adentro del HTML de la
   portada, y solo de la portada: arranca apenas esta la letra, sin otro viaje al servidor.
   React espera a que termine para hidratar (ver main.tsx), asi no se traba en el medio.
   Todo se dibuja en una capa aparte y al final no queda nada en la pagina. */
(() => {
  const raiz = document.documentElement
  if (!raiz.classList.contains('intro')) return
  const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)]
  const R = (e) => e.getBoundingClientRect(), css = (e) => getComputedStyle(e), n1 = (v) => Math.round(v * 10) / 10
  const PLUMA = 'cubic-bezier(.35,.1,.25,1)', LLENA = 'cubic-bezier(.65,0,.3,1)', GIRA = 'cubic-bezier(.5,0,.1,1)'
  const AZUL = '#1F3A68', NS = 'http://www.w3.org/2000/svg'
  // contornos de Archivo (ancho 125, peso 480), en milesimas del cuerpo de letra
  const LETRAS = {"M": "M104 0V-687H296L484 -286Q491 -271 502 -245Q513 -219 525 -191Q536 -163 545 -140H552Q560 -161 571 -187Q582 -214 593 -240Q604 -266 612 -284L801 -687H990V0H865V-434Q865 -451 865 -474Q866 -496 866 -518Q867 -540 868 -556H860Q855 -542 847 -522Q839 -502 831 -482Q823 -462 815 -447L606 0H484L274 -447Q265 -466 256 -487Q248 -507 241 -525Q234 -544 229 -556H221Q222 -542 223 -521Q223 -500 224 -477Q224 -454 224 -434V0Z", "A": "M29 0 376 -687H519L866 0H729L653 -151H233L158 0ZM283 -253H603L510 -444Q504 -455 495 -475Q485 -496 476 -517Q466 -539 458 -556Q451 -574 448 -578H440Q430 -558 418 -531Q406 -504 395 -480Q384 -456 377 -443Z", "S": "M431 12Q356 12 290 3Q223 -6 172 -30Q121 -53 92 -96Q64 -139 64 -206Q64 -209 64 -213Q64 -217 65 -219H188Q188 -214 187 -208Q186 -202 186 -194Q186 -159 216 -136Q245 -114 300 -103Q355 -92 429 -92Q462 -92 495 -95Q528 -98 558 -104Q587 -111 610 -122Q633 -133 646 -150Q660 -166 660 -188Q660 -219 636 -237Q612 -256 570 -268Q529 -280 478 -287Q427 -295 372 -304Q317 -312 266 -326Q215 -340 174 -362Q132 -384 108 -419Q84 -454 84 -506Q84 -550 105 -585Q126 -621 169 -646Q212 -672 277 -685Q342 -699 430 -699Q519 -699 583 -684Q646 -669 685 -642Q725 -616 743 -581Q761 -546 761 -507V-489H638V-506Q638 -530 614 -550Q589 -570 544 -583Q500 -595 439 -595Q362 -595 312 -584Q262 -574 238 -555Q213 -536 213 -511Q213 -484 237 -467Q261 -451 302 -440Q344 -430 395 -423Q446 -415 501 -406Q556 -397 607 -383Q658 -370 699 -347Q740 -324 764 -289Q789 -254 789 -203Q789 -124 743 -77Q698 -29 618 -9Q537 12 431 12Z", "&": "M405 12Q293 12 215 -11Q137 -34 97 -79Q56 -124 56 -189Q56 -253 95 -296Q133 -340 192 -356V-360Q144 -377 111 -414Q77 -452 77 -507Q77 -567 119 -610Q160 -653 237 -676Q314 -699 421 -699Q525 -699 600 -675Q675 -651 716 -610Q756 -568 756 -513V-496H643V-505Q643 -539 614 -562Q585 -585 536 -596Q487 -608 427 -608Q381 -608 340 -602Q298 -596 265 -582Q232 -569 214 -548Q195 -528 195 -498Q195 -459 217 -436Q238 -414 274 -404Q310 -394 352 -394H470V-309H344Q300 -309 261 -299Q222 -289 198 -265Q174 -241 174 -199Q174 -157 203 -130Q232 -104 286 -92Q340 -79 415 -79Q495 -79 545 -94Q596 -108 620 -136Q643 -164 643 -204V-394H872V-309H756V-207Q756 -136 718 -87Q679 -38 601 -13Q524 12 405 12Z", "C": "M489 12Q353 12 260 -29Q167 -69 121 -149Q74 -228 74 -344Q74 -514 181 -606Q287 -699 487 -699Q602 -699 690 -668Q777 -636 826 -576Q876 -516 876 -428H753Q753 -485 719 -522Q685 -558 625 -576Q565 -594 485 -594Q400 -594 336 -567Q273 -540 238 -487Q202 -434 202 -357V-332Q202 -252 238 -199Q274 -146 338 -120Q402 -93 487 -93Q570 -93 630 -111Q690 -128 723 -165Q756 -202 756 -257H877Q877 -171 828 -110Q779 -50 691 -19Q604 12 489 12Z", "O": "M511 12Q376 12 278 -29Q179 -70 127 -150Q74 -229 74 -343Q74 -459 127 -538Q179 -617 278 -658Q376 -699 511 -699Q647 -699 744 -658Q842 -617 895 -538Q948 -459 948 -343Q948 -229 895 -150Q842 -70 744 -29Q647 12 511 12ZM511 -93Q577 -93 633 -108Q689 -122 731 -152Q773 -181 796 -226Q820 -271 820 -333V-356Q820 -416 796 -462Q773 -507 731 -536Q689 -565 633 -579Q577 -594 511 -594Q445 -594 389 -579Q333 -565 291 -536Q249 -507 226 -462Q203 -416 203 -356V-333Q203 -271 226 -226Q249 -181 291 -152Q333 -122 389 -108Q445 -93 511 -93Z"}
  /* el boceto de cada pagina, en medidas de su captura (500 de ancho):
     r = caja [x, y, ancho, alto, radio] · f = foto (caja con cruz) · t = renglon [x, y, largo] */
  const BOCETOS = {
    finan: { r: [[25, 28, 310, 36, 5], [25, 82, 327, 36, 5], [25, 371, 313, 72, 36], [25, 753, 450, 320, 20], [65, 834, 242, 34, 5]],
      t: [[25, 174, 442], [25, 208, 445], [25, 242, 390], [25, 275, 421], [25, 308, 127], [25, 482, 170], [25, 535, 187], [25, 597, 450], [25, 638, 141], [276, 638, 162], [25, 671, 176], [276, 671, 145], [65, 811, 260]] },
    m1: { f: [[0, 0, 500, 322, 0]], r: [[40, 336, 210, 98, 5], [20, 507, 266, 26, 5], [20, 543, 402, 26, 5], [20, 729, 224, 66, 33], [256, 729, 224, 66, 33], [20, 905, 370, 30, 5]],
      t: [[20, 452, 224], [23, 480, 227], [20, 607, 445], [20, 647, 456], [20, 685, 146]] },
    yoyo: { f: [[16, 16, 468, 606, 22]], r: [[44, 44, 410, 88, 8], [20, 734, 459, 61, 30], [20, 820, 458, 250, 18], [44, 868, 54, 60, 5]],
      t: [[20, 663, 400], [20, 694, 382], [44, 850, 126], [116, 920, 130], [116, 946, 120]] },
  }
  let an = [], capa, listo = false

  const terminar = () => {
    if (listo) return
    listo = true
    an.forEach((a) => a.cancel())
    capa?.remove()
    raiz.classList.remove('intro', 'trazando')
    for (const e of ['wheel', 'touchmove', 'keydown']) removeEventListener(e, terminar)
    removeEventListener('resize', alCambiar)
    removeEventListener('scroll', alBajar)
    dispatchEvent(new Event('intro-fin'))
  }
  const alBajar = () => { if (scrollY > 4) terminar() }
  /* En el celular la barra del navegador (la de Instagram, sobre todo) cambia el alto apenas
     abre: eso no corta la intro. Un cambio de ancho (girar el telefono) si. */
  const ancho = innerWidth
  const alCambiar = () => { if (innerWidth !== ancho || innerWidth > 700) terminar() }
  // tiempos en segundos
  const mover = (el, cuadros, t, d, e = LLENA, fill = 'both') => { an.push(el.animate(cuadros, { duration: d * 1000, delay: t * 1000, easing: e, fill })) }
  // espera a que los cuadros salgan parejos (tres seguidos), con un tope de 0,7 s
  const calma = () => new Promise((ok) => { let bien = 0, antes = 0, fin = performance.now() + 700
    const f = (t) => { bien = antes && t - antes < 30 ? bien + 1 : 0; antes = t; if (bien > 2 || t > fin) ok(); else requestAnimationFrame(f) }; requestAnimationFrame(f) })
  const pone = (padre, tag, at) => { const n = document.createElementNS(NS, tag); for (const a in at) n.setAttribute(a, at[a]); padre.append(n); return n }
  const caja = (x, y, w, h, r) => { r = Math.min(r, w / 2, h / 2); [x, y, w, h, r] = [x, y, w, h, r].map(n1)
    return `M${x + r} ${y}h${n1(w - 2 * r)}a${r} ${r} 0 0 1 ${r} ${r}v${n1(h - 2 * r)}a${r} ${r} 0 0 1 ${-r} ${r}h${n1(2 * r - w)}a${r} ${r} 0 0 1 ${-r} ${-r}v${n1(2 * r - h)}a${r} ${r} 0 0 1 ${r} ${-r}z` }
  const traza = (padre, d, t, dur, at = {}) => { const n = pone(padre, 'path', { d, pathLength: 1, 'stroke-dasharray': '1 1.1', ...at }); mover(n, [{ strokeDashoffset: 1.01 }, { strokeDashoffset: 0 }], t, dur, PLUMA); return n }

  function dibujar() {
    const W = raiz.clientWidth, H = innerHeight, angosto = W <= 860
    const letras = $$('.gigante span[aria-hidden] > span'), px = parseFloat(css(letras[0]).fontSize), u = px / 1000
    const cx = document.createElement('canvas').getContext('2d'); cx.font = `480 expanded ${px}px Archivo`
    const m = cx.measureText('H'), r0 = R(letras[0]), base = r0.top + (r0.height - m.fontBoundingBoxAscent - m.fontBoundingBoxDescent) / 2 + m.fontBoundingBoxAscent, techo = base - m.actualBoundingBoxAscent
    const piso = $('.portada .piso'), h1 = $('.portada .bajada'), cab = $('header'), fijo = $('.fijo'), p = R(piso)
    const marcos = $$('.viva-marco'), vistos = marcos.filter((x) => { const r = R(x), c = r.left + r.width / 2; return c > 0 && c < W })

    capa = document.createElement('div'); capa.id = 'plano'; capa.setAttribute('aria-hidden', 'true'); capa.style.height = H + 'px'
    const g = pone(pone(capa, 'svg', { width: W, height: H }), 'g', { fill: 'none', stroke: AZUL, 'stroke-width': 1.5, 'stroke-linejoin': 'round' })

    // ── 1. el trazo ──────────────────────────────────────────────
    const guias = pone(g, 'g', { 'stroke-width': 1 }), fina = { opacity: .38 }
    traza(guias, `M0 ${n1(techo)}H${W}`, 0, .5, fina); traza(guias, `M${W} ${n1(base)}H0`, .04, .5, fina)
    traza(guias, `M${n1(p.left)} 0V${H}`, .02, .55, fina); traza(guias, `M${n1(p.right)} ${H}V0`, .06, .55, fina)
    // la marca de cruce, como en un plano
    for (const x of [p.left, p.right]) for (const y of [techo, base]) for (const d of [`M${n1(x - 8)} ${n1(y)}h16`, `M${n1(x)} ${n1(y - 8)}v16`]) traza(guias, d, .2, .2)
    traza(g, `M${n1(p.left)} ${n1(p.top + p.height / 2)}H${n1(p.right)}`, .12, .5)

    const nodos = pone(g, 'g', { fill: '#D9E3F2', 'stroke-width': 1 })
    letras.forEach((l, i) => {
      const x = R(l).left, d = LETRAS[l.textContent], t0 = .08 + i * .05
      const letra = pone(g, 'g', { transform: `translate(${n1(x)} ${n1(base)}) scale(${u})`, 'stroke-width': 1.5 / u })
      d.split(/(?=M)/).forEach((s) => traza(letra, s, t0, .85))
      if (angosto) return
      // los puntos con los que se dibuja una letra: aparecen al paso de la pluma
      // (solo esquinas y extremos de las curvas, y nunca dos pegados)
      let ax = 0, ay = 0, puntos = []
      for (const [, c, v] of d.matchAll(/([MLHVQC])([^A-Z]*)/g)) {
        const q = v.match(/-?[\d.]+/g).map(Number)
        if (c === 'H') ax = q[0]; else if (c === 'V') ay = q[0]; else [ax, ay] = q.slice(-2)
        const curva = c === 'Q' || c === 'C', [mx, my] = q.slice(-4)
        if ((!curva || Math.abs(mx - ax) < 2 || Math.abs(my - ay) < 2) && puntos.every(([e, f]) => Math.hypot(e - ax, f - ay) > 75)) puntos.push([ax, ay])
      }
      puntos.forEach(([a, b], k) => { const n = pone(nodos, 'rect', { x: n1(x + a * u - 2.5), y: n1(base + b * u - 2.5), width: 5, height: 5 }); mover(n, [{ opacity: 0 }, { opacity: 1 }], t0 + .06 + k / puntos.length * .6, .08, 'linear') })
    })
    const botones = $$('.portada-acciones .boton').filter((b) => b.offsetWidth)
    botones.forEach((b, i) => { const r = R(b); traza(g, caja(r.left + .75, r.top + .75, r.width - 1.5, r.height - 1.5, parseFloat(css(b).borderRadius)), .28 + i * .07, .5) })

    // ── 2. el color, desde la linea para los dos lados ────────────
    const T = .92, abajo = [{ clipPath: 'inset(0 -2% 100% -2%)' }, { clipPath: 'inset(0 -2% -12% -2%)' }], arriba = [{ clipPath: 'inset(100% -3% 0 -3%)' }, { clipPath: 'inset(-4% -3% -4% -3%)' }]
    mover(piso, [{ opacity: 0 }, { opacity: 1 }], T - .1, .1, 'linear')
    letras.forEach((l, i) => mover(l, arriba, T + i * .03, .5))
    mover(h1, abajo, T + .04, .42); botones.forEach((b, i) => mover(b, abajo, T + .1 + i * .05, .42))
    mover(cab, arriba, T + .3, .42)
    $$('.viva-nombre').forEach((x) => mover(x, abajo, T + .3, .36))
    mover(nodos, [{ opacity: 1 }, { opacity: 0 }], T + .08, .3, 'linear')
    mover(guias, [{ opacity: 1 }, { opacity: 0 }], T + .35, .4, 'linear')
    mover(g, [{ opacity: 1 }, { opacity: 0 }], T + .6, .25, 'linear')

    vistos.forEach((marco, i) => {
      const cel = $('.cel', marco), frente = $('.cel-frente', cel), w = cel.offsetWidth, h = cel.offsetHeight, r = R(marco), t = .12 + i * .07
      // una copia vacia del telefono, con la misma perspectiva: ahi va el dibujo
      const copia = marco.cloneNode(false), hoja = cel.cloneNode(false), giro = css(marco.parentElement).getPropertyValue('--giro')
      copia.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;--ancho:${w}px;--giro:${giro};--mx:0`
      hoja.style.animationDelay = css(cel).animationDelay
      const s = pone(hoja, 'svg', { width: w, height: h, fill: 'none', stroke: AZUL, 'stroke-width': 1.5 })
      traza(s, caja(.75, .75, w - 1.5, h - 1.5, w * .15), t, .8)
      const m = parseFloat(css(frente).paddingLeft), tapa = parseFloat(css(frente, '::before').top)
      traza(s, caja(m, m, w - 2 * m, h - 2 * m, (w - 2 * m) * .13), t + .1, .75, { 'stroke-width': 1 })
      const isla = w * .31; traza(s, caja((w - isla) / 2, tapa, isla, isla / 3.5, 99), t + .4, .35, { 'stroke-width': 1 })
      const k = (w - 2 * m) / 500, y0 = $('.cel-estado', cel).offsetHeight, b = BOCETOS[$('img', marco).getAttribute('src').match(/(\w+)-arriba/)?.[1]]
      if (b) { const v = pone(s, 'svg', { x: m, y: m + y0, width: w - 2 * m, height: h - 2 * m - 8 - y0, 'stroke-width': 1.1, opacity: .8 }), cae = (y) => t + .3 + y / 1000 * .38
        for (const q of [...(b.f || []), ...(b.r || [])]) traza(v, caja(...q.map((z) => z * k)), cae(q[1]), .42)
        for (const [x, y, a, c] of b.f || []) { traza(v, `M${n1(x * k + 4)} ${n1(y * k + 4)}L${n1((x + a) * k - 4)} ${n1((y + c) * k - 4)}`, cae(y) + .12, .4, { opacity: .45 }); traza(v, `M${n1((x + a) * k - 4)} ${n1(y * k + 4)}L${n1(x * k + 4)} ${n1((y + c) * k - 4)}`, cae(y) + .18, .4, { opacity: .45 }) }
        for (const [x, y, a] of b.t) traza(v, `M${n1(x * k)} ${n1(y * k)}h${n1(a * k)}`, cae(y), .3) }
      const filo = document.createElement('b'); hoja.append(filo); copia.append(hoja); capa.append(copia)

      // el color baja por el telefono y le va borrando el dibujo, mientras gira
      const c0 = T + .12 + i * .08, dur = .82
      mover(s, [{ clipPath: 'inset(0 -4px 0 -4px)' }, { clipPath: 'inset(100% -4px 0 -4px)' }], c0, dur)
      mover(filo, [{ transform: 'none' }, { transform: `translateY(${h}px)` }], c0, dur)
      mover(filo, [{ opacity: 0 }, { opacity: 1, offset: .15 }, { opacity: 1, offset: .8 }, { opacity: 0 }], c0, dur, 'linear')
      const llega = [{ clipPath: 'inset(0 -1px 100% -1px)' }, { clipPath: 'inset(0 -1px 0 -1px)' }]
      const cantos = $$(':scope > i', cel), fondo = cantos.at(-1)
      for (const e of [frente, ...cantos]) mover(e, llega, c0, dur)
      mover(fondo, [{ boxShadow: '0 34px 60px -6px rgba(4,10,48,0)' }, {}], c0 + dur, .35, 'ease-out')
      mover(fondo, [{ clipPath: 'inset(-90px -90px -130px)' }, { clipPath: 'inset(-90px -90px -130px)' }], c0 + dur, .35, 'linear', 'forwards')
      for (const pseudoElement of ['::before', '::after']) an.push(cel.animate([{ opacity: 0 }, { opacity: 1 }], { pseudoElement, duration: 150, delay: (c0 + .3) * 1000, fill: 'both' }))
      for (const e of [cel, hoja]) mover(e, [{ transform: 'rotateX(0deg) rotateY(0deg)' }, {}], T + .05 + i * .08, 1.05, GIRA)
    })
    // en el celular, el telefono de al lado y el boton fijo entran al final
    marcos.filter((x) => !vistos.includes(x)).forEach((x) => mover(x, [{ transform: 'translateX(90px)', visibility: 'hidden' }, { transform: 'none', visibility: 'visible' }], T + .55, .6, 'cubic-bezier(.16,1,.3,1)'))
    if (fijo?.offsetWidth) mover(fijo, [{ transform: 'translateY(110%)', visibility: 'hidden' }, { transform: 'none', visibility: 'visible' }], T + .55, .5, 'cubic-bezier(.16,1,.3,1)')

    document.body.append(capa)
    // las dos copias flotan a la par
    vistos.forEach((marco, i) => { const [a, b] = [$('.cel', marco), $$('.cel', capa)[i]].map((e) => e.getAnimations().find((x) => x.animationName === 'flota')); if (a && b) b.currentTime = a.currentTime })
    /* la primera vez que la placa dibuja los telefonos tarda, y se comia medio trazo. Se hace
       antes: la escena a mitad de camino, tapada por el papel vacio, hasta que va pareja */
    const papel = document.createElement('div'); papel.className = 'papel'; capa.append(papel)
    const poner = (t) => an.forEach((a) => { a.pause(); a.currentTime = t })
    poner(1350)
    raiz.classList.add('trazando')
    calma().then(() => { if (listo) return; poner(0); return calma() }).then(() => {
      if (listo) return
      papel.remove()
      const ya = document.timeline.currentTime; an.forEach((a) => { a.startTime = ya })
    })
    // si la persona ya quiere bajar o tocar algo, no se la frena
    for (const e of ['wheel', 'touchmove', 'keydown']) addEventListener(e, terminar, { passive: true })
    addEventListener('resize', alCambiar)
    addEventListener('scroll', alBajar, { passive: true })
    Promise.all(an.map((a) => a.finished)).then(terminar, () => {})
  }

  // las capturas de los telefonos ya decodificadas, sin esperarlas mas de medio segundo
  const fotos = Promise.race([Promise.all($$('.viva-marco img').map((f) => f.decode().catch(() => {}))), new Promise((ok) => setTimeout(ok, 500))])
  Promise.all([document.fonts.load('480 60px Archivo'), fotos]).then(() => {
    if (!raiz.classList.contains('intro') || scrollY > 4) return terminar()
    try { dibujar() } catch (e) { terminar(); console.error('intro:', e) }
  }, terminar)
})()
