import { useEffect } from "react"
import Lenis from "lenis"

/* GSAP pesa mas que todo el resto del sitio y no hace falta para ver la portada:
   se baja aparte, despues de pintar. En las demas paginas, main.tsx lo espera antes
   de dibujar, porque ahi la entrada la hace GSAP. */
type Lib = { gsap: typeof import("gsap")["gsap"]; ScrollTrigger: typeof import("gsap/ScrollTrigger")["ScrollTrigger"] }
let lib: Lib | undefined
export const cargarGsap = async () => {
  if (lib) return
  const [a, b] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger")])
  if (lib) return
  a.gsap.registerPlugin(b.ScrollTrigger)
  a.gsap.ticker.lagSmoothing(0)
  lib = { gsap: a.gsap, ScrollTrigger: b.ScrollTrigger }
}

/* Antes de cambiar de ruta hay que devolverle el DOM a React tal como lo
   dejo. ScrollTrigger, al clavar la portada (pin: true), la envuelve en un
   div "pin-spacer" que React no conoce. Cuando la ruta cambia y React
   desmonta <Inicio/>, intenta sacar .portada de <main>, donde ya no esta:
   NotFoundError, y React 19 responde desmontando el arbol entero. La barra,
   el pie y el boton de WhatsApp desaparecen y la pagina queda en blanco.
   kill(true) revierte cada trigger de forma SINCRONA: saca el spacer y
   restaura los estilos, antes de que React toque nada. */
export function revertirScroll() {
  lib?.ScrollTrigger.getAll().forEach((t) => t.kill(true))
}

/* Lenis suaviza la rueda: en Windows el mouse scrollea a saltos secos y
   las animaciones scrub se sienten toscas sin esta interpolacion. En
   touch no interviene (el scroll nativo del celular ya es fluido).
   Es un singleton: vive una sola vez, fuera del ciclo de React. */
/* respectReducedMotion en false por lo mismo que se explica en useScroll: con las
   animaciones de Windows apagadas, los botones saltaban de golpe. */
export const lenis = new Lenis({ duration: 1.05, respectReducedMotion: false })
lenis.on("scroll", () => lib?.ScrollTrigger.update())
const pulso = (ms: number) => { lenis.raf(ms); requestAnimationFrame(pulso) }
requestAnimationFrame(pulso)

/* ═══════════════════════════════════════════════════════════════
   La coreografia de scroll. Cuatro actos, todos NOTORIOS:

   1. LA PORTADA SE VA POR CAPAS. Las letras de MAS & CO suben
      escalonadas y las paginas de abajo viajan cada una a su ritmo.
   2. LAS CAPTURAS ENTRAN CON CORTINA. El marco se descubre de abajo
      hacia arriba, la imagen respira de 1.3 a 1 mientras pasa, y
      cada obra deriva desde su costado: la primera desde la
      izquierda, la segunda desde la derecha.
   3. LA PLACA SE DA VUELTA. Cada celda entra girando en 3D desde
      arriba, una tras otra.
   4. EL BLOQUE NAVY CRECE. Llega chico y levantado, y al entrar se
      expande hasta ocupar todo el ancho, como una tapa que cae.

   ═══════════════════════════════════════════════════════════════ */
export function useScroll(ruta?: string) {
  useEffect(() => {
    /* Durante el prerender (scripts/prerender.mjs) no se arma ninguna
       coreografia: los fromTo dejarian las cortinas en clipPath 100% y las
       fichas en opacidad 0, y eso es lo que quedaria escrito en el HTML que
       lee Google. El HTML estatico tiene que salir con todo VISIBLE. */
    if ((window as unknown as { __PRERENDER__?: boolean }).__PRERENDER__) return
    /* Ojo: aca NO se respeta prefers-reduced-motion a proposito. Windows con
       "efectos de animacion" apagados (muy comun) lo reporta activo y dejaba
       la web sin UNA sola animacion. Decision del dueno: el sitio se anima
       siempre. */

    /* En la portada se arma cuando el navegador queda libre: son decenas de medidas
       y trababan la carga justo cuando la persona empieza a mirar. En las demas
       paginas va enseguida, porque ahi la entrada la hace GSAP. */
    let ctx: ReturnType<Lib["gsap"]["context"]> | undefined
    let vivo = true
    const armar = () => {
      if (!lib) { cargarGsap().then(() => { if (vivo && !ctx) armar() }, () => {}); return }
      const { gsap } = lib
      ctx = gsap.context(() => {
      const mm = gsap.matchMedia()

      // ── 1 · la portada se va por capas ────────────────────────
      /* Sin clavarla (antes: pin de media pantalla). Con paginas adentro, el pin
         dejaba un azul vacio cuando las letras ya se habian ido. Ahora las
         letras suben una por una y cada pagina viaja a su ritmo. */
      mm.add("(min-width: 861px)", () => {
        const letras = document.querySelectorAll('.gigante span[aria-hidden] > span')
        if (!letras.length) return
        const tl = gsap.timeline({
          scrollTrigger: { trigger: ".portada", start: "top top", end: "bottom 20%", scrub: 0.5 },
        })
        /* y: 0 obligatorio: GSAP lee la matriz mientras la entrada CSS tiene la
           letra escondida abajo, y sin esto la dejaba escondida para siempre. */
        tl.fromTo(letras, { y: 0, yPercent: 0 }, { y: 0, yPercent: -70, stagger: 0.04, ease: "none", duration: 0.7 }, 0)
        gsap.utils.toArray<HTMLElement>(".viva").forEach((v, i) => {
          tl.fromTo(v, { y: 0 }, { y: [-30, -110, -60][i % 3], ease: "none", duration: 1 }, 0)
        })
      })

      // ── titulos: suben rotando apenas, con peso ───────────────
      gsap.utils.toArray<HTMLElement>("h2.titulo").forEach((t) => {
        gsap.fromTo(
          t,
          { yPercent: 120, rotate: 4, opacity: 0 },
          {
            yPercent: 0,
            rotate: 0,
            opacity: 1,
            duration: 1.1,
            ease: "expo.out",
            scrollTrigger: { trigger: t, start: "top 97%" },
          }
        )
      })

      // ── 2 · las capturas: cortina, respiracion y deriva ───────
      gsap.utils.toArray<HTMLElement>(".obra").forEach((obra, i) => {
        const marco = obra.querySelector<HTMLElement>(".lienzo")
        const foto = obra.querySelector<HTMLElement>("img.ancha")

        // la cortina que descubre el marco
        if (marco) {
          gsap.fromTo(
            marco,
            { clipPath: "inset(100% 0% 0% 0%)" },
            {
              clipPath: "inset(0% 0% 0% 0%)",
              /* Era 1,3 s con expo.inOut, la peor combinacion para quien baja
                 rapido: esa curva es LENTA al principio, asi que durante media
                 cortina no pasaba nada visible y el marco llegaba a mitad de
                 pantalla todavia tapado. power3.out arranca fuerte. */
              duration: 0.65,
              ease: "power3.out",
              scrollTrigger: {
                trigger: obra,
                start: "top 92%",
                /* con scroll rapido, saltar al estado final en vez de animar
                   con retraso */
                fastScrollEnd: true,
              },
            }
          )
        }
        // la imagen respira mientras el marco cruza la pantalla
        if (foto && marco) {
          gsap.fromTo(
            foto,
            { scale: 1.3 },
            {
              scale: 1,
              ease: "none",
              scrollTrigger: {
                trigger: marco,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.4,
              },
            }
          )
        }
        // cada obra deriva desde su costado (solo con pantalla ancha:
        // en el celular ese corrimiento desborda el ancho)
        mm.add("(min-width: 861px)", () => {
          gsap.fromTo(
            obra,
            { x: i % 2 === 0 ? -90 : 90 },
            {
              x: 0,
              ease: "none",
              scrollTrigger: {
                trigger: obra,
                start: "top bottom",
                end: "top 62%",
                scrub: 0.3,
              },
            }
          )
        })
      })

      // ── 3 · la placa se da vuelta en 3D ───────────────────────
      gsap.utils.toArray<HTMLElement>(".placa").forEach((placa) => {
        const celdas = placa.querySelectorAll("div")
        gsap.set(celdas, { transformPerspective: 650, transformOrigin: "50% 0%" })
        gsap.fromTo(
          celdas,
          { rotateX: -85, opacity: 0 },
          {
            rotateX: 0,
            opacity: 1,
            duration: 0.5,
            stagger: 0.06,
            ease: "expo.out",
            scrollTrigger: { trigger: placa, start: "top 95%", fastScrollEnd: true },
          }
        )
      })

      // ── 4 · el bloque navy crece hasta ocupar todo ────────────
      gsap.utils.toArray<HTMLElement>(".tinta").forEach((bloque) => {
        gsap.fromTo(
          bloque,
          { scale: 0.92, y: 80, transformOrigin: "50% 0%" },
          {
            scale: 1,
            y: 0,
            ease: "none",
            scrollTrigger: {
              trigger: bloque,
              start: "top 96%",
              /* terminaba al 38% de la pantalla: el bloque llegaba casi al
                 centro sin haber terminado de crecer. */
              end: "top 62%",
              scrub: 0.25,
            },
          }
        )
      })

      // ── el resto: entradas puntuales ──────────────────────────
      gsap.utils.toArray<HTMLElement>(".ficha, .acciones, .rama, .obra-bajada").forEach((el) => {
        gsap.fromTo(
          el,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.45,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 96%", fastScrollEnd: true },
          }
        )
      })

      gsap.utils.toArray<HTMLElement>(".vias").forEach((v) => {
        gsap.fromTo(
          v.querySelectorAll("a"),
          { y: 26, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.75,
            stagger: 0.09,
            ease: "expo.out",
            scrollTrigger: { trigger: v, start: "top 93%" },
          }
        )
      })

      gsap.utils.toArray<HTMLElement>(".pie").forEach((el) => {
        gsap.fromTo(
          el,
          { opacity: 0 },
          { opacity: 1, duration: 1, scrollTrigger: { trigger: el, start: "top 98%" } }
        )
      })

      /* La entrada del hero NO va por GSAP: vive en CSS (@keyframes
         entrada-hero en index.css). Motivo: la entrada anima los MISMOS
         elementos que el pin del acto 1, y dos tweens escribiendo la
         misma opacidad terminan mal — scrollear durante la entrada dejaba
         la placa invisible para siempre. Una animacion CSS no toca
         estilos inline, asi que no puede ensuciar las fotos que
         ScrollTrigger guarda para sus refresh. La de las paginas sueltas
         si queda en GSAP: ahi no hay scrub que pelee. */
      gsap.fromTo(
        ".pagina .eje > *",
        { y: 34, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.9, stagger: 0.09, ease: "expo.out", delay: 0.05 }
      )

      // la barra de progreso
      gsap.to(".progreso", {
        scaleX: 1,
        ease: "none",
        scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.3 },
      })
    }) }

    /* Las medidas cambian cuando carga la tipografia y las imagenes:
       sin este refresco los disparos quedan corridos. */
    const refrescar = () => lib?.ScrollTrigger.refresh()
    const enPortada = !!document.querySelector(".portada")
    let espera = 0
    const gestos = ["wheel", "touchstart", "keydown", "pointerdown"] as const
    const armarYa = () => {
      clearTimeout(espera)
      gestos.forEach((g) => removeEventListener(g, armarYa))
      if (!ctx) armar()
    }
    if (enPortada) {
      /* si la persona baja antes, se arma en ese momento: si no, los titulos se
         verian quietos y despues desaparecerian para volver a entrar */
      espera = window.setTimeout(armarYa, 1600)
      gestos.forEach((g) => addEventListener(g, armarYa, { passive: true }))
    } else armar()
    document.fonts?.ready.then(refrescar)
    addEventListener("load", refrescar)

    return () => {
      vivo = false
      clearTimeout(espera)
      gestos.forEach((g) => removeEventListener(g, armarYa))
      ctx?.revert()
      removeEventListener("load", refrescar)
    }
  }, [ruta])
}
