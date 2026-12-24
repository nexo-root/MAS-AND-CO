import { useEffect, useRef } from "react"

/* ═══════════════════════════════════════════════════════════════
   Curvas de nivel: el mapa de un terreno que respira.

   Un campo de altura suave (suma de senos) y las lineas donde cruza cada
   nivel, con marching squares.

   22/12/2026: se redibujaba a 15 cuadros por segundo para ahorrar y se veia a
   los saltos. Ahora va a los cuadros de la pantalla, y cuesta menos que antes:
   · los senos salen de tablas por columna y por fila: sin(a+b) y sin(a-b) se
     arman multiplicando, asi que no hay ni un Math.sin por celda;
   · cada celda se recorre una sola vez y mira solo los niveles que la cruzan,
     en vez de recorrer la grilla entera once veces;
   · la que no se ve no dibuja nada.
   ═══════════════════════════════════════════════════════════════ */

const PASO = 28        // resolucion de la grilla de calculo, en pixeles
const NIVELES = 11     // cuantas curvas
const PRIMERO = -2.6
const SALTO = 5.2 / (NIVELES - 1)

/* 23/12/2026: habia dos lienzos, uno en la portada y otro en el resto, y las lineas se
   cortaban en el borde. Ahora es uno solo, fijo, entre el color de las secciones y el
   contenido (ver el final de index.css). El celeste del trazo se lee sobre el azul y
   sobre el crema: por eso la linea sigue igual y lo unico que cambia es el fondo. */
export default function Curvas() {
  const lienzo = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const cv = lienzo.current
    const ctx = cv?.getContext("2d")
    if (!cv || !ctx) return

    const velocidad = 0.00026
    let ancho = 0, alto = 0, cols = 0, filas = 0, cuadro = 0, vivo = false
    let campo = new Float32Array(0)
    let tx = new Float32Array(0), ty = new Float32Array(0)

    const medir = () => {
      const dpr = Math.min(devicePixelRatio || 1, 1.5)
      ancho = innerWidth
      alto = innerHeight
      cv.width = Math.round(ancho * dpr)
      cv.height = Math.round(alto * dpr)
      cv.style.width = ancho + "px"
      cv.style.height = alto + "px"
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
      ctx.lineCap = "round"
      cols = Math.ceil(ancho / PASO) + 1
      filas = Math.ceil(alto / PASO) + 1
      campo = new Float32Array(cols * filas)
      tx = new Float32Array(cols * 5)
      ty = new Float32Array(filas * 5)
    }

    const dibujar = (t: number) => {
      const { sin, cos } = Math
      for (let c = 0, i = 0; c < cols; c++) {
        const x = c * PASO
        tx[i++] = sin(x * 0.0016 + t)
        tx[i++] = sin(x * 0.0011 + t * 1.3); tx[i++] = cos(x * 0.0011 + t * 1.3)
        tx[i++] = sin(x * 0.0009 - t * 0.6); tx[i++] = cos(x * 0.0009 - t * 0.6)
      }
      for (let f = 0, i = 0; f < filas; f++) {
        const y = f * PASO
        ty[i++] = sin(y * 0.0021 - t * 0.8) * 0.9
        ty[i++] = sin(y * 0.0011) * 0.7; ty[i++] = cos(y * 0.0011) * 0.7
        ty[i++] = sin(y * 0.00153) * 0.6; ty[i++] = cos(y * 0.00153) * 0.6
      }
      for (let f = 0, k = 0; f < filas; f++) {
        const g = f * 5, a = ty[g], sb = ty[g + 1], cb = ty[g + 2], sd = ty[g + 3], cd = ty[g + 4]
        for (let c = 0, i = 0; c < cols; c++, i += 5)
          campo[k++] = tx[i] + a + tx[i + 1] * cb + tx[i + 2] * sb + tx[i + 3] * cd - tx[i + 4] * sd
      }

      const trazos: Path2D[] = []
      for (let n = 0; n < NIVELES; n++) trazos.push(new Path2D())

      for (let f = 0; f < filas - 1; f++) {
        for (let c = 0; c < cols - 1; c++) {
          const i = f * cols + c
          const a = campo[i], b = campo[i + 1], e = campo[i + cols], d = campo[i + cols + 1]
          const min = Math.min(a, b, d, e), max = Math.max(a, b, d, e)
          const desde = Math.max(0, Math.ceil((min - PRIMERO) / SALTO))
          const hasta = Math.min(NIVELES - 1, Math.floor((max - PRIMERO) / SALTO))
          if (desde > hasta) continue
          const x = c * PASO, y = f * PASO
          for (let n = desde; n <= hasta; n++) {
            const v = PRIMERO + n * SALTO
            let m = 0, x0 = 0, y0 = 0, x1 = 0, y1 = 0
            if ((a > v) !== (b > v)) { x0 = x + PASO * (v - a) / (b - a); y0 = y; m = 1 }
            if ((b > v) !== (d > v)) {
              const py = y + PASO * (v - b) / (d - b)
              if (m) { x1 = x + PASO; y1 = py } else { x0 = x + PASO; y0 = py }
              m++
            }
            if ((e > v) !== (d > v)) {
              const px = x + PASO * (v - e) / (d - e)
              if (m) { x1 = px; y1 = y + PASO } else { x0 = px; y0 = y + PASO }
              m++
            }
            if ((a > v) !== (e > v)) { x1 = x; y1 = y + PASO * (v - a) / (e - a); m++ }
            if (m === 2) { trazos[n].moveTo(x0, y0); trazos[n].lineTo(x1, y1) }
          }
        }
      }

      const oscuro = document.documentElement.dataset.tema === "oscuro"
      const color = oscuro ? "158,184,228" : "122,150,200"
      const base = oscuro ? 0.28 : 0.42, rango = 0.22
      ctx.clearRect(0, 0, ancho, alto)
      for (let n = 0; n < NIVELES; n++) {
        // las del medio se ven un poco mas que las de los extremos
        const centro = 1 - Math.abs(n / (NIVELES - 1) - 0.5) * 2
        ctx.strokeStyle = `rgba(${color},${(base + centro * rango).toFixed(3)})`
        ctx.stroke(trazos[n])
      }
    }

    const latir = (ms: number) => {
      cuadro = 0
      if (!vivo || document.hidden) return
      dibujar(ms * velocidad)
      cuadro = requestAnimationFrame(latir)
    }
    const seguir = () => { if (vivo && !cuadro) cuadro = requestAnimationFrame(latir) }

    /* Se mueve siempre y en toda la pagina, tambien con las animaciones de Windows
       apagadas (decision del dueno, ver scroll.ts). */
    const arrancar = () => { vivo = true; medir(); dibujar(performance.now() * velocidad); seguir() }

    let espera = 0
    const cuandoLibre = () => { espera = window.setTimeout(arrancar, 300) }
    if (document.readyState === "complete") cuandoLibre()
    else addEventListener("load", cuandoLibre, { once: true })

    const redibujar = () => { if (vivo) { medir(); dibujar(performance.now() * velocidad); seguir() } }
    const alTema = new MutationObserver(redibujar)
    alTema.observe(document.documentElement, { attributeFilter: ["data-tema"] })
    addEventListener("resize", redibujar, { passive: true })
    document.addEventListener("visibilitychange", seguir)
    return () => {
      vivo = false
      cancelAnimationFrame(cuadro)
      clearTimeout(espera)
      alTema.disconnect()
      removeEventListener("load", cuandoLibre)
      removeEventListener("resize", redibujar)
      document.removeEventListener("visibilitychange", seguir)
    }
  }, [])

  return <canvas className="curvas" ref={lienzo} aria-hidden="true" />
}
