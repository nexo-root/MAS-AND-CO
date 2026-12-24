/* Los tres planes y sus precios (12/12/2026). Felipe decidio publicar precios
   fijos: hasta ese dia todo era "por presupuesto".

   ESTE ES EL UNICO LUGAR donde se escriben los numeros. El inicio, /precios/,
   las preguntas y las paginas por rubro los leen de aca. Un precio publicado
   obliga (ley 24.240, art. 8): si cambia, se cambia aca y se vuelve a publicar
   el mismo dia. */

/* Los nombres los eligio Felipe (24/12/2026): Pagina Plus, Pagina Pro y Pagina Premium.
   Tambien se cambian solo aca: el resto de la web los lee de PLANES. */
export type Plan = {
  id: string
  nombre: string
  precio: number
  para: string
  sentido: string     // debajo del nombre, que hace: cinco palabras como mucho
  funciones: number   // cuantas de FUNCIONES incluye, desde la primera
  ejemplo: { texto: string; href: string }
}

/* Lo que se lee en la tarjeta: seis lineas y nada mas (Felipe, 22/12: «son demasiadas
   cosas para leer»). La lista completa, FUNCIONES, esta en /precios/#incluye. */
export const RESUMEN: { texto: string; desde: number }[] = [
  { texto: "Diseño propio, celular y compu", desde: 0 },
  { texto: "WhatsApp, mapa y dominio", desde: 0 },
  { texto: "Cotizador, turnos o catálogo", desde: 1 },
  { texto: "Google Maps y formulario", desde: 1 },
  { texto: "Panel de reservas y precios", desde: 2 },
  { texto: "10 flyers y portada de redes", desde: 2 },
]

export const FUNCIONES = [
  // Plus (6)
  "Diseño propio para tu negocio",
  "Se ve bien en celular y computadora",
  "Tus fotos, horarios y ubicación",
  "Botón de WhatsApp y mapa",
  "Dominio a tu nombre",
  "Preparada para que Google la lea",
  // Pro (12)
  "Cotizador, turnos, catálogo o carta",
  "La consulta llega escrita a tu WhatsApp",
  "Formulario que te llega al correo",
  "Galería de fotos o antes y después",
  "Tu ficha de Google Maps armada",
  "Código QR para tu local",
  // Premium (16)
  "Panel para cambiar precios y turnos",
  "Reservas, grupos fijos y cuotas del mes",
  "10 flyers listos para publicar",
  "Foto de perfil y portada para tus redes",
]

/* Como se muestran (22/12/2026), segun lo pedido y lo que encontramos investigado:
   · el caro primero y el recomendado destacado (CXL: suben la eleccion del destacado);
   · el del medio dice cuanto MAS sale que el de abajo, no solo el total (Allard, Hardisty
     y Griffin, Journal of Marketing Research, 2019);
   · el precio es lo mas grande de la tarjeta, y mas en la del medio;
   · nada de precio tachado: no hubo un precio anterior, seria una oferta falsa.
   Los precios los fijo Felipe el 22/12. */
export const PLANES: Plan[] = [
  {
    id: "pagina",
    nombre: "Página Plus",
    precio: 190000,
    para: "Para que te encuentren y te escriban.",
    sentido: "Te ven y te escriben",
    funciones: 6,
    ejemplo: { texto: "creditofinan.com", href: "https://creditofinan.com/" },
  },
  {
    id: "herramienta",
    nombre: "Página Pro",
    precio: 230000,
    para: "Para que la consulta te llegue armada.",
    sentido: "Atiende por vos",
    funciones: 12,
    ejemplo: { texto: "m1talleres.com", href: "https://m1talleres.com/" },
  },
  {
    id: "panel",
    nombre: "Página Premium",
    precio: 499000,
    para: "Para manejar turnos y reservas vos mismo.",
    sentido: "La manejás vos",
    funciones: 16,
    ejemplo: { texto: "un panel de muestra", href: "/muestras/yoyobeach/#panel" },
  },
]

export const pesos = (n: number) => "$" + n.toLocaleString("es-AR")
export const DESDE = pesos(PLANES[0].precio)
export const HASTA = pesos(PLANES[PLANES.length - 1].precio)
/* "$150.000, $200.000 o $300.000", para las respuestas escritas */
export const LISTA = PLANES.map((p) => pesos(p.precio)).join(", ").replace(/, ([^,]*)$/, " o $1")

const wa = (plan: string) =>
  "https://wa.me/5493764615587?text=" +
  encodeURIComponent(`Hola, quiero la ${plan} para mi negocio`)

const corto = (p: Plan) => p.nombre.replace("Página ", "")

/* Cada plan entero es el boton: toca cualquier parte y abre WhatsApp con el
   plan ya escrito. El ejemplo va fuera del enlace para poder abrirlo aparte. */
export function Planes() {
  const extra = PLANES[1].precio - PLANES[0].precio
  return (
    <div className="planes">
      {PLANES.map((p, nivel) => ({ p, nivel })).reverse().map(({ p, nivel }) => (
        <article className={`plan plan-${p.id}`} key={p.id}>
          {nivel === 1 && <span className="plan-cinta">Recomendado</span>}
          <a className="plan-toque" href={wa(p.nombre)} target="_blank" rel="noopener">
            <h3><small>Página</small> {corto(p)}</h3>
            <p className="plan-sentido">{p.sentido}</p>
            <p className="plan-precio">{pesos(p.precio)}</p>
            {nivel === 1 && <p className="plan-oferta">Por {pesos(extra)} más, el doble de cosas</p>}
            <p className="plan-gusto">La pagás recién cuando te gusta</p>
            <ul>
              {RESUMEN.map((x) => nivel >= x.desde
                ? <li key={x.texto}>{x.texto}</li>
                : <li key={x.texto} className="no"><span className="oculto">No incluye: </span>{x.texto}</li>)}
            </ul>
            <span className="plan-ir">Quiero este</span>
          </a>
        </article>
      ))}
    </div>
  )
}

/* El detalle entero, para el que ya eligio y quiere revisar renglon por renglon. */
export function PlanesDetalle() {
  return (
    <div className="detalle" id="incluye">
      <table>
        <thead>
          <tr><th scope="col">Qué incluye</th>{PLANES.map((p) => <th scope="col" key={p.id}>{corto(p)}</th>)}</tr>
        </thead>
        <tbody>
          {FUNCIONES.map((f, i) => (
            <tr key={f}>
              <th scope="row">{f}</th>
              {PLANES.map((p) => (
                <td key={p.id}><i className={i < p.funciones ? "si" : "no"} /><span className="oculto">{i < p.funciones ? "Sí" : "No"}</span></td>
              ))}
            </tr>
          ))}
          <tr>
            <th scope="row">Ejemplo</th>
            {PLANES.map((p) => <td key={p.id}><a href={p.ejemplo.href} target="_blank" rel="noopener">{p.ejemplo.texto.replace("un panel de muestra", "Ver panel").replace(".com", "")}</a></td>)}
          </tr>
        </tbody>
      </table>
    </div>
  )
}
