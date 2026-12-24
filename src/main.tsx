import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App, { rutaActual } from './App.tsx'
import { cargarPagina } from './paginas-diferidas'
import { cargarGsap } from './scroll'

/* createRoot y NO hydrateRoot, aunque las paginas lleguen prerenderizadas.
   Probado el 26/09/2026: hydrateRoot tira el error #418 en las 16 rutas. El
   prerender (scripts/prerender.mjs) guarda el DOM que dibujo el navegador, no
   el HTML de react-dom/server, y en ese DOM los textos pegados de JSX
   ("Actualizado el {d} de {mes}") quedan fundidos en un solo nodo, sin los
   <!-- --> que React necesita para hidratar. Para hidratar habria que pasar a
   SSR de verdad (ver la memoria masandco-seo-arquitectura: se descarto porque
   Lenis, GSAP y el canvas no corren en Node).

   Antes de dibujar se baja el pedazo de la pagina donde se entro (si no es la
   portada): mientras tanto se sigue viendo el HTML prerenderizado, y React lo
   reemplaza de una vez, sin pantalla en blanco (ver paginas-diferidas.tsx). */
/* 23/12/2026: la portada SI se hidrata. El #418 venia solo de esos textos pegados, y
   ahora prerender.mjs les pone el separador que React espera. Asi la pagina se arma una
   vez y no dos, que era el bloqueo mas largo al abrir. Quedan con createRoot las demas
   rutas. */
const enPortada = location.pathname === '/'
const dibujar = () => {
  const raiz = document.getElementById('root')!
  const app = <StrictMode><App /></StrictMode>
  if (enPortada && raiz.dataset.lista !== undefined) {
    hydrateRoot(raiz, app, { onRecoverableError: (e) => console.error('hidratar:', e) })
    return
  }
  createRoot(raiz).render(app)
}
/* La intro de la portada corre sola sobre el HTML (src/intro/plano.js). Hidratar en el
   medio la trababa: se espera a que termine, con un tope por si algo falla. */
const introLista = () =>
  new Promise<void>((ok) => {
    if (!document.documentElement.classList.contains('intro')) return ok()
    addEventListener('intro-fin', () => ok(), { once: true })
    setTimeout(ok, 5000)
  })
Promise.all([cargarPagina(rutaActual()), enPortada ? introLista() : cargarGsap()]).then(dibujar, dibujar)
