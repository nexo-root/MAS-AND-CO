import { useEffect, useState } from "react"
import { flushSync } from "react-dom"
import { Planes } from "./Planes"
import Curvas from "./Curvas"
import VariableFontCursorProximity from "./components/originkit/dynamic-weight"
import { cargarPagina, paginaLista, recargarUnaVez } from "./paginas-diferidas"
import { Cabeza } from "./seo/Cabeza"
import { RUTAS, normalizar, rutaDesdeHash, rutaPorId, rutaPorPath } from "./seo/rutas"
import { useScroll, lenis, revertirScroll } from "./scroll"

const WA = "https://wa.me/5493764615587?text=Hola%2C%20quiero%20consultar"
const BASE = import.meta.env.BASE_URL

/* ═══════════════════════════════════════════════════════════════
   Mas & Co — papel y tinta.

   Ocho vistas, todas con RUTA REAL: /, /precios/, /preguntas-frecuentes/,
   tres paginas por rubro, /quienes-somos/ y /terminos/. El inicio es el
   recorrido con scroll; el resto vive fuera del recorrido.

   Antes el ruteo era por hash (#/quienes-somos) porque GitHub Pages no
   tiene servidor. El precio era que Google veia UNA sola URL. Ahora cada
   ruta se prerenderiza a docs/<ruta>/index.html (scripts/prerender.mjs),
   asi que GitHub la sirve como archivo y la app la toma con pushState.
   Los hashes viejos se traducen al cargar, para que ningun enlace muera.
   ═══════════════════════════════════════════════════════════════ */

export function rutaActual(): string {
  const vieja = rutaDesdeHash(location.hash)
  if (vieja) {
    history.replaceState(null, "", vieja.path)
    return vieja.id
  }
  return rutaPorPath(location.pathname)?.id ?? "inicio"
}

function usarRuta(): string {
  const [ruta, setRuta] = useState<string>(rutaActual)
  useEffect(() => {
    /* La pagina de destino se baja ANTES de cambiar (paginas-diferidas.tsx):
       mientras llega, sigue a la vista la anterior. Si se hace clic en dos
       enlaces seguidos, gana el ultimo. */
    let pedido = 0
    const cambiar = () => {
      const n = ++pedido
      const destino = rutaActual()
      cargarPagina(destino).then(
        () => {
          if (n !== pedido) return
          revertirScroll() // ver scroll.ts: sin esto React revienta al desmontar la portada clavada
          setRuta(destino)
        },
        recargarUnaVez,
      )
    }
    /* Los enlaces internos no recargan: un solo oyente en el documento
       intercepta cualquier <a href="/..."> sin target y hace pushState. */
    const alClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null
      if (!a || a.target === "_blank" || a.hasAttribute("download")) return
      const href = a.getAttribute("href") ?? ""
      if (!href.startsWith("/") || href.startsWith("//")) return
      e.preventDefault()
      if (normalizar(location.pathname) !== normalizar(href)) history.pushState(null, "", href)
      cambiar()
    }
    addEventListener("popstate", cambiar)
    document.addEventListener("click", alClick)
    return () => {
      removeEventListener("popstate", cambiar)
      document.removeEventListener("click", alClick)
    }
  }, [])
  return ruta
}

/* La palanca de tema, de Uiverse (Uncannypotato69), tal cual su marcado.
   Al cambiarla, toda la pagina cruza de papel a tinta con una transicion
   de color. */
function Palanca({ oscuro, alternar }: { oscuro: boolean; alternar: () => void }) {
  return (
    <span className="palanca">
      {/* From Uiverse.io by Uncannypotato69 */}
      <label className="cursor-pointer relative h-[3em] w-[6em] rounded-full bg-[hsl(0,0%,7%)] shadow-[0px_2px_4px_0px_rgb(18,18,18,0.25),0px_4px_8px_0px_rgb(18,18,18,0.35)]">
        <span className="absolute inset-[0.1em] rounded-full border-[1px] border-[hsl(0,0%,25%)]"></span>
        <div className="absolute left-[0.5em] top-1/2 flex h-[2em] w-[2em] -translate-y-1/2 items-center justify-center rounded-full bg-white shadow-[inset_0px_2px_2px_0px_hsl(0,0%,85%)]">
          <div className="h-[1.5em] w-[1.5em] rounded-full bg-[hsl(0,0%,7%)] shadow-[0px_2px_2px_0px_hsl(0,0%,85%)]"></div>
        </div>
        <div className="absolute right-[0.5em] top-1/2 h-[0.25em] w-[1.5em] -translate-y-1/2 rounded-full bg-[hsl(0,0%,50%)] shadow-[inset_0px_2px_1px_0px_hsl(0,0%,40%)]"></div>
        <input
          className="peer h-[1em] w-[1em] opacity-0"
          type="checkbox"
          checked={oscuro}
          onChange={alternar}
          aria-label="Cambiar entre tema claro y oscuro"
        />
        <span className="absolute left-[0.25em] top-1/2 flex h-[2.5em] w-[2.5em] -translate-y-1/2 items-center justify-center rounded-full bg-[rgb(26,26,26)] shadow-[inset_4px_4px_4px_0px_rgba(64,64,64,0.25),inset_-4px_-4px_4px_0px_rgba(16,16,16,0.5)] duration-300 peer-checked:left-[calc(100%-2.75em)]">
          <span className="relative h-full w-full rounded-full">
            <span className="absolute inset-[0.1em] rounded-full border-[1px] border-[hsl(0,0%,50%)]"></span>
          </span>
        </span>
      </label>
    </span>
  )
}

/* La captura de escritorio va SOLA dentro del marco. Antes tenia el celular
   montado abajo a la derecha, que probaba que el sitio es responsive pero
   tapaba desde el 45% del alto: en El Arbolito se comia el ultimo item de la
   tira de comodidades y en Terra la mitad del buscador. Felipe lo pidio limpio
   y a tamano completo, igual en las cuatro.

   Las capturas van al DOBLE de lo que miden en pantalla. A 980 px se
   mostraban a 1238 y quedaban estiradas un 26% —en retina, la mitad de eso—
   y la letra de las barras de navegacion salia lavada. A 1960 sobra densidad
   y siguen pesando menos de 140 KB cada una. */
function Obra({ id, url, titulo, rubro, bajada }: {
  id: string; url: string; titulo: string; rubro: string; bajada: string
}) {
  return (
    <a className="obra" href={url} target="_blank" rel="noopener">
      <div className="lienzo">
        <img className="ancha" src={`${BASE}fotos/${id}.webp`} srcSet={`${BASE}fotos/${id}-1000.webp 1000w, ${BASE}fotos/${id}.webp 1960w`} sizes="(max-width:760px) 330px, 1240px" width={1960} height={1274}
             loading="lazy" decoding="async" alt={`Sitio de ${titulo} visto en computadora`} />
      </div>
      <div className="ficha">
        <h3>{titulo}</h3>
        <small>{rubro}</small>
        <span className="ir">Abrir sitio</span>
      </div>
      <p className="obra-bajada">{bajada}</p>
    </a>
  )
}

/* Los disenos de muestra son trabajo propio, no encargos: van sin enlace y
   rotulados como lo que son. Mezclarlos con los clientes reales seria vender
   como antecedente algo que nadie pago, y es la linea que no se cruza. */
const VIVAS = [
  { id: "finan", fondo: "#f1f0ea", tinta: "#0b0f19", nombre: "Crédito Finan", rubro: "Consultora de crédito", url: "https://creditofinan.com/" },
  { id: "m1", fondo: "#130c0c", tinta: "#fff", nombre: "M1 Pintura", rubro: "Taller de chapa y pintura", url: "https://m1talleres.com/" },
  { id: "yoyo", fondo: "#ebe2ca", tinta: "#0b0f19", nombre: "Yoyo Beach", rubro: "Cancha con turnos", url: "https://yoyobeachvoley.com/" },
]

/* La pantalla del celular. Al entrar baja solo la parte de arriba, que es lo que se
   ve; el resto se suma debajo con la pagina ya cargada, y recien ahi se recorre. No se
   reemplaza una foto por otra: Google contaba ese cambio como fin de la carga (5,5 s). */
function Captura({ id, nombre }: { id: string; nombre: string }) {
  const [entera, setEntera] = useState(false)
  useEffect(() => {
    if ((window as unknown as { __PRERENDER__?: boolean }).__PRERENDER__) return
    let t = 0, vivo = true
    const pedir = () => {
      t = window.setTimeout(() => {
        const foto = new Image()
        foto.src = `${BASE}fotos/vivas/${id}-resto.webp`
        foto.decode().then(() => { if (vivo) setEntera(true) }, () => {})
      }, 1800)
    }
    if (document.readyState === "complete") pedir()
    else addEventListener("load", pedir, { once: true })
    return () => { vivo = false; clearTimeout(t); removeEventListener("load", pedir) }
  }, [id])
  return (
    <span className={entera ? "tira entera" : "tira"}>
      <img src={`${BASE}fotos/vivas/${id}-arriba.webp`} width={480} height={1080} decoding="async" alt={`Página web de ${nombre}`} />
      {entera && <img src={`${BASE}fotos/vivas/${id}-resto.webp`} width={660} height={1629} decoding="async" alt="" />}
    </span>
  )
}

function Inicio() {
  return (
    <>
      <Cabeza ruta={rutaPorId("inicio")} />
      <section className="portada">
        <div className="eje">
          {/* El logotipo es decoracion, no el titulo de la pagina: el H1 real es
              la bajada, que dice lo que vendemos. */}
          <div className="gigante" aria-hidden="true">
            <VariableFontCursorProximity
              label="MAS & CO"
              fromWeight={480}
              toWeight={900}
              strength={42}
              fontSize="clamp(2.6rem, 13.2vw, 12rem)"
              color="currentColor"
              transition={{ type: "tween", duration: 0.3, ease: "easeOut" }}
              style={{ overflow: "visible" }}
            />
          </div>
          <div className="piso" />
          <div className="bajo-piso">
            <h1 className="bajada">Páginas web para negocios <em>que trabajan por vos.</em></h1>
            <div className="portada-acciones">
              <a className="boton portada-boton" href={WA} target="_blank" rel="noopener">Escribinos</a>
              <a className="boton portada-precios" href="#precio"
                 onClick={(e) => { e.preventDefault(); lenis.scrollTo("#precio", { duration: 1, force: true, offset: innerWidth < 861 ? -34 : 0 }) }}>Ver precios</a>
            </div>
          </div>
          {/* Paginas de clientes, reales y recorriendose solas: lo que vendemos, a la
              vista al entrar. Cada una entera es el enlace a su sitio. */}
          <div className="vivas"
               onPointerMove={(e) => {
                 const r = e.currentTarget.getBoundingClientRect()
                 e.currentTarget.style.setProperty("--mx", ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
               }}
               onPointerLeave={(e) => e.currentTarget.style.setProperty("--mx", "0")}>
            {VIVAS.map((v) => (
              <a key={v.id} className="viva" href={v.url} target="_blank" rel="noopener">
                <span className="viva-nombre"><b>{v.nombre}</b>{v.rubro}</span>
                <span className="viva-marco">
                  <span className="cel">
                    {/* el canto del telefono: laminas una detras de otra */}
                    {Array.from({ length: 5 }, (_, i) => <i key={i} style={{ transform: `translateZ(${-3.6 * (i + 1)}px)` }} />)}
                    <span className="cel-frente">
                      <span className="cel-pantalla" style={{ background: v.fondo, color: v.tinta }}>
                        {/* barra de estado, como la del telefono */}
                        <span className="cel-estado" aria-hidden="true">
                          <b>9:41</b>
                          <svg viewBox="0 0 52 12" fill="currentColor">
                            <path d="M0 8h3v4H0zM5 6h3v6H5zM10 3h3v9h-3zM15 0h3v12h-3z" />
                            <path d="M29 3c2.6 0 5 1 6.7 2.7L34.3 7a7.500 7.500 0 0 0-10.600 0l-1.400-1.300A9.500 9.500 0 0 1 29 3zm0 4c1.5 0 2.8.6 3.8 1.5L29 12l-3.800-3.500C26.200 7.600 27.500 7 29 7z" />
                            <rect x="38.500" y="1.500" width="11" height="9" rx="2" fill="none" stroke="currentColor" opacity=".5" />
                            <rect x="40" y="3" width="8" height="6" rx="1" /><path d="M51 4.500v3c1-.3 1-2.700 0-3z" />
                          </svg>
                        </span>
                        <span className="cel-vista">
                        <Captura id={v.id} nombre={v.nombre} />
                      </span>
                      <span className="cel-inicio" aria-hidden="true" />
                      </span>
                    </span>
                  </span>
                </span>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* Los precios, apenas termina la portada: grandes y a la vista (Felipe, 22/12/2026).
          Reemplaza a la seccion de texto «Paginas web para negocios»; sus enlaces quedan aca. */}
      <section id="precio">
        <div className="eje">
          <h2 className="titulo">Cuánto cuesta una página web.</h2>
          <p className="seccion-bajada">
            Precio fijo y a la vista. Armamos la página de tu negocio, la ves andando y la pagás en un
            solo pago, recién cuando te gusta.
          </p>
          <Planes />
          <p className="seccion-bajada">El mantenimiento va aparte y el primer mes no se cobra.</p>
          <p className="enlaces">
            <a href="/precios/#incluye">Todo lo que incluye cada plan</a>
            <a href="/precios/">Qué cotiza el mercado</a>
            <a href="/preguntas-frecuentes/">Preguntas frecuentes</a>
            <a href="/como-elegir-quien-hace-tu-pagina-web/">Cómo elegir quién te la hace</a>
            <a href="/casos/">Ejemplos por rubro</a>
            <a href="/quienes-somos/">Quiénes somos</a>
          </p>
        </div>
      </section>

      {/* Además de la página (7/11/2026). Mas & Co ya hace sistemas (los paneles de Yoyobeach y Festus) y no se veía.
          Fichas con una línea de estado en el color vivo: el servicio andando, no una lista de palabras. */}
      <section id="ademas">
        <div className="eje">
          <h2 className="titulo">Además de la página.</h2>
          <p className="seccion-bajada">La página es la base. Si tu negocio lo necesita, le sumamos herramientas para que trabaje solo.</p>
          <div className="extras">
            <article className="extra">
              <p className="extra-rotulo">La base</p>
              <h3>Tu página web</h3>
              <p>La que aparece en Google y adonde mandás a la gente desde Instagram, con tu dominio.</p>
              <p className="extra-estado"><i></i>Publicada · tunegocio.com.ar</p>
              <a className="extra-ir" href="/casos/">Ver ejemplos</a>
            </article>
            <article className="extra">
              <p className="extra-rotulo">Se suma</p>
              <h3>Turnos, reservas y cuotas</h3>
              <p>La gente ve qué hay libre y pide su lugar; vos lo confirmás desde el celular. También grupos fijos y cuotas del mes.</p>
              <p className="extra-estado"><i></i>Hoy · 4 turnos libres</p>
              <a className="extra-ir" href="/muestras/yoyobeach/#panel">Ver un panel de ejemplo</a>
            </article>
            <article className="extra">
              <p className="extra-rotulo">Se suma</p>
              <h3>Asistente de WhatsApp con IA</h3>
              <p>Contesta precios, horarios y disponibilidad a cualquier hora, y te pasa las consultas de los que quieren comprar.</p>
              <p className="extra-estado"><i></i>Respondió a las 23:41</p>
            </article>
          </div>
        </div>
      </section>

      <section id="trabajos">
        <div className="eje">
          <h2 className="titulo">Publicado y andando.</h2>
          <Obra id="m1" url="https://m1talleres.com/"
                titulo="M1 Pintura y Carrocería" rubro="Taller de chapa y pintura"
                bajada="Autos de antes y después, y un cotizador que arma el WhatsApp con el daño marcado." />
          {/* Los casos tenian pagina propia pero solo se llegaba por el pie: el
              estudio de visibilidad en IA (26/09) ni los encontro. */}
          <p className="enlaces">
            <a href="/casos/">Ejemplos de todos los rubros</a>
            <a href="/caso/m1/">El caso de M1</a>
            <a href="/caso/credito-finan/">El caso de Crédito Finan</a>
          </p>
        </div>
      </section>


      {/* Así trabajamos (7/11/2026): los mismos pasos del video del proceso, en filas grandes para leer de un vistazo. */}
      <section id="como">
        <div className="eje">
          <h2 className="titulo">Así trabajamos.</h2>
          <ol className="pasos">
            <li><span>01</span><div><b>Diseños para elegir</b><p>Armamos diseños para tu negocio y elegís el que más te gusta.</p></div></li>
            <li><span>02</span><div><b>Precio fijo, a la vista</b><p>Elegís tu plan antes de arrancar, y el precio no cambia después.</p></div></li>
            <li><span>03</span><div><b>Lista en días</b><p>La ves andando en tu celular, en un link de prueba, con tus fotos y tus datos.</p></div></li>
            <li><span>04</span><div><b>Un solo pago, al final</b><p>Si te gusta, la pagás y se publica con tu dominio. Las consultas te llegan a tu correo y a tu WhatsApp.</p></div></li>
          </ol>
        </div>
      </section>
    </>
  )
}

export default function App() {
  const ruta = usarRuta()
  useScroll(ruta)

  /* Normalmente la pagina ya esta bajada (main.tsx y el clic la bajan antes).
     Si no, se baja aca y se vuelve a dibujar al llegar. */
  const Pagina = ruta === "inicio" ? undefined : paginaLista(ruta)
  const [, redibujar] = useState(0)
  useEffect(() => {
    if (ruta === "inicio" || paginaLista(ruta)) return
    cargarPagina(ruta).then(() => redibujar((x) => x + 1), recargarUnaVez)
  }, [ruta])

  /* Arriba de todo en cada ruta nueva. Va en un efecto sobre `ruta` y no
     dentro de cambiar(): ahi la pagina nueva todavia no existe, y medido, un
     clic en el pie dejaba la ruta siguiente abierta en el scroll 2954. Ademas
     Lenis pierde la cuenta cuando el scroll lo movio otro (el navegador al
     enfocar un enlace, por ejemplo), asi que se le pide con force y se
     acompana con el scrollTo nativo. */
  useEffect(() => {
    window.scrollTo(0, 0)
    lenis.scrollTo(0, { immediate: true, force: true })
    /* un enlace con ancla (/precios/#incluye) baja hasta ahi cuando la pagina ya entro */
    const ancla = /^#[a-z-]+$/.test(location.hash) ? document.querySelector<HTMLElement>(location.hash) : null
    if (!ancla) return
    const t = setTimeout(() => lenis.scrollTo(ancla, { duration: 1, force: true, offset: -20 }), 500)
    return () => clearTimeout(t)
  }, [ruta])

  // 24/12/2026 (Felipe): siempre abre de dia; la noche no se recuerda
  const [oscuro, setOscuro] = useState(false)
  useEffect(() => {
    document.documentElement.dataset.tema = oscuro ? "oscuro" : "claro"
  }, [oscuro])

  /* De dia a noche: la pagina nueva se abre en un circulo desde el interruptor.
     El navegador anima una foto de la pantalla, asi que no cuesta nada; el que no
     lo soporta cambia directo. */
  const cambiarTema = () => {
    const raiz = document.documentElement
    const poner = () => {
      raiz.dataset.tema = oscuro ? "claro" : "oscuro"
      flushSync(() => setOscuro(!oscuro))
    }
    const r = document.querySelector(".palanca")?.getBoundingClientRect()
    if (!document.startViewTransition || !r) return poner()
    const x = r.x + r.width / 2, y = r.y + r.height / 2
    raiz.style.setProperty("--tx", `${x}px`)
    raiz.style.setProperty("--ty", `${y}px`)
    raiz.style.setProperty("--tr", `${Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))}px`)
    raiz.classList.add("cambiando")
    document.startViewTransition(poner).finished.finally(() => raiz.classList.remove("cambiando"))
  }

  /* la barra gana fondo apenas se scrollea (centinela de 1px), y mientras esta
     sobre la portada azul va en blanco sobre azul */
  useEffect(() => {
    const cab = document.querySelector("header")
    const c = document.getElementById("centinela")
    if (!cab || !c) return
    const ob = new IntersectionObserver(
      (e) => cab.classList.toggle("pegada", !e[0].isIntersecting),
      { threshold: 0 }
    )
    ob.observe(c)
    // solo cuando la portada cruza la altura de la barra, no en cada scroll
    const portada = document.querySelector(".portada")
    const sobre = new IntersectionObserver(
      (e) => cab.classList.toggle("sobre-azul", e[e.length - 1].isIntersecting),
      { rootMargin: "-60px 0px -90% 0px" }
    )
    const ahorro = new IntersectionObserver(([e]) => portada?.classList.toggle("quieta", !e.isIntersecting))
    if (portada) { sobre.observe(portada); ahorro.observe(portada) }
    else cab.classList.remove("sobre-azul")
    return () => { ob.disconnect(); sobre.disconnect(); ahorro.disconnect() }
  }, [ruta])

  return (
    <>
      <div id="centinela" style={{ position: "absolute", top: 0, height: 1, width: 1 }} />
      <div className="progreso" aria-hidden="true" />

      <header className={ruta === "inicio" ? "sobre-azul" : undefined}>
        <div className="eje barra">
          <a className="marca" href="/">MAS &amp; CO</a>
          <nav className="menu">
            <a href="/precios/">Precios</a>
            <a href="/casos/">Ejemplos</a>
            <a href="/quienes-somos/">Quiénes somos</a>
            <a href="/preguntas-frecuentes/">Preguntas</a>
          </nav>
          <Palanca oscuro={oscuro} alternar={cambiarTema} />
        </div>
      </header>

      <main>
        <Curvas />
        {ruta === "inicio" ? <Inicio /> : Pagina && <Pagina />}

        <section className="tinta" id="contacto">
          <div className="eje">
            <p className="rama">La rama de tecnología del grupo Mas, junto a CMD y Mas &amp; Sons.</p>
            <h2 className="titulo enorme">Contanos qué<br />necesitás.</h2>
            <div className="acciones">
              <a className="boton claro" href={WA} target="_blank" rel="noopener">Escribinos por WhatsApp</a>
            </div>
            <div className="vias">
              <a href="https://wa.me/5493764615587" target="_blank" rel="noopener">+54 9 3764 61-5587</a>
              <a href="mailto:masandco.mas@gmail.com">masandco.mas@gmail.com</a>
              <a href="https://instagram.com/masandco.mas" target="_blank" rel="noopener">@masandco.mas</a>
            </div>
          </div>
          <footer>
            <div className="eje pie">
              <span className="logo-pie">MAS &amp; CO</span>
              <nav className="pie-enlaces">
                {RUTAS.filter((r) => r.path !== "/").map((r) => (
                  <a key={r.id} href={r.path}>{r.nombre}</a>
                ))}
              </nav>
              <span>Argentina</span>
            </div>
          </footer>
        </section>
      </main>

      <a className="fijo" href={WA} target="_blank" rel="noopener">Escribinos por WhatsApp</a>
    </>
  )
}
