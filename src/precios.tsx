import { Cabeza } from "./seo/Cabeza"
import { ORIGEN, rutaPorId } from "./seo/rutas"
import { ldFaq, ldServicio, type Pregunta } from "./seo/ld"
import { Actualizado } from "./guias"
import { Planes, PlanesDetalle, PLANES, pesos, DESDE, HASTA, LISTA } from "./Planes"

const WA = "https://wa.me/5493764615587?text=Hola%2C%20quiero%20la%20p%C3%A1gina%20web%20de%20mi%20negocio"

/* La pagina que ataca la busqueda de mayor intencion del rubro: "cuanto cuesta
   una pagina web en Argentina". Los estudios que rankean ahi contestan con un
   rango. Desde el 12/12/2026 nosotros contestamos con el precio: tres planes
   fijos (Planes.tsx, el unico lugar donde se escriben los numeros). Antes era
   todo por presupuesto (decision del 11/09/2026, que Felipe cambio).

   Las cifras de terceros son las que cada estudio publica en su propio sitio,
   con nombre y fecha. No se inventa ni se redondea: si cambian, se actualiza
   aca. */

const MERCADO = [
  {
    que: "Landing page (una sola pantalla)",
    faro: "$80.000 a $150.000",
    dwc: "$250.000 a $1.200.000",
    nos: `${PLANES[0].nombre}, ${DESDE}`,
  },
  {
    que: "Página institucional (varias secciones)",
    faro: "$180.000 a $350.000",
    dwc: "$1.000.000 a $3.000.000",
    nos: `${DESDE} a ${HASTA}, precio fijo`,
  },
  {
    que: "Tienda online",
    faro: "$350.000 a $700.000",
    dwc: "$750.000 a $6.000.000",
    nos: "Por presupuesto",
  },
  {
    que: "Mantenimiento mensual",
    faro: "$15.000 a $40.000",
    dwc: "$60.000 a $200.000",
    nos: "Va aparte; el primer mes es gratis",
  },
]

const FAQ: Pregunta[] = [
  {
    q: "¿Cuánto cuesta una página web en Argentina en 2026?",
    a: `Según los estudios que publican sus precios, una página institucional cuesta entre $180.000 y $350.000 en los estudios más accesibles y hasta $3.000.000 en agencias corporativas. En Mas & Co el precio es fijo y está publicado: ${LISTA}, según el plan. Se paga en un solo pago, cuando la ves terminada. Lista en días.`,
  },
  {
    q: "¿Cuánto sale una página web en Argentina?",
    a: `Según lo que publican los estudios, una página institucional sale entre $180.000 y $350.000 en los más accesibles y más de $1.000.000 en las agencias corporativas, y una landing arranca en $80.000. En Mas & Co sale ${LISTA}, según el plan, en un solo pago al final.`,
  },
  {
    q: "¿Qué tarifario manejan los diseñadores web en Argentina?",
    a: "Los que publican sus precios cobran por tipo de página: una landing de $80.000 a $1.200.000, una página institucional de $180.000 a $3.000.000 y una tienda online de $350.000 a $6.000.000, según el estudio (Faro Studio 2026 y Diseño Web Córdoba 2025). El mantenimiento mensual va de $15.000 a $200.000.",
  },
  {
    q: "¿Cuánto cuesta una página web profesional para un negocio chico?",
    a: `Una página institucional con varias secciones y dominio propio cuesta entre $180.000 y $350.000 en los estudios más accesibles de Argentina, según lo que publican en sus sitios. En Mas & Co arranca en ${DESDE}, con diseño propio y en un solo pago al final.`,
  },
  {
    q: "¿Qué diferencia hay entre los tres planes?",
    a: `${PLANES.map((p) => `${p.nombre} (${pesos(p.precio)}): ${p.para.replace(/\.$/, "").replace(/^Para /, "para ")}`).join(". ")}. Los tres llevan diseño propio, tus fotos y tu información, y el dominio a tu nombre.`,
  },
  {
    q: "¿El precio puede cambiar después?",
    a: "No. Elegís el plan antes de que arranquemos y ese es el precio. Si en el camino querés sumar algo que es de otro plan, te lo decimos antes de hacerlo. Aparte van solo las suscripciones a plataformas de terceros y el mantenimiento, y solo si los querés.",
  },
  {
    q: "¿Cómo se paga?",
    a: "En un solo pago, recién cuando ves la página terminada en un link de prueba. Si no te gusta, no pagás.",
  },
  {
    q: "¿Qué es el mantenimiento y cuánto cuesta?",
    a: "Cubre el dominio, el alojamiento, los respaldos y el soporte. Va aparte del plan y el primer mes es gratis. Si lo interrumpís, el sitio puede salir de línea y se retoma cuando quieras.",
  },
  {
    q: "¿Cuánto tarda?",
    a: "Días, no semanas: depende de lo que lleve la página y de cuándo nos pasás las fotos y la información.",
  },
]

export function Precios() {
  const ruta = rutaPorId("precios")
  return (
    <section className="pagina">
      <Cabeza
        ruta={ruta}
        ld={[
          ldFaq(FAQ),
          ldServicio(
            "Página web institucional a medida",
            `Diseño y desarrollo de una página web institucional para un negocio, con diseño propio, lista en días. Precio fijo: ${LISTA}, según el plan.`,
            ORIGEN + ruta.path,
          ),
        ]}
      />
      <div className="eje">
        <p className="miga">
          <a href="/">Inicio</a> · Precios
        </p>
        <h1 className="titulo">Cuánto cuesta una página web en Argentina.</h1>

        <p className="respuesta">
          Una página institucional para un negocio cuesta entre $180.000 y $350.000 en los
          estudios más accesibles del país, y arriba de $1.000.000 en las agencias
          corporativas. En Mas &amp; Co <b>el precio es fijo y está publicado: {LISTA}</b>,
          según el plan. La pagás en un solo pago, cuando la ves terminada. Lista en días.
        </p>
        <Actualizado iso={ruta.actualizado} />

        <h2 className="oculto">Los tres planes</h2>
        <Planes />
        <PlanesDetalle />

        <div className="prosa">
          <h2>Lo que cotiza el mercado</h2>
          <p>
            Los números no son nuestros: son los que cada estudio publica en su propio sitio,
            con su nombre y su fecha. Los ponemos para que sepas contra qué comparar
            nuestros precios.
          </p>
          <div className="tabla-scroll">
            <table className="tabla">
              <thead>
                <tr>
                  <th>Qué</th>
                  <th>Faro Studio (2026)</th>
                  <th>Diseño Web Córdoba (2025)</th>
                  <th>Mas &amp; Co</th>
                </tr>
              </thead>
              <tbody>
                {MERCADO.map((f) => (
                  <tr key={f.que}>
                    <td>{f.que}</td>
                    <td data-col="Faro Studio">{f.faro}</td>
                    <td data-col="Diseño Web Córdoba">{f.dwc}</td>
                    <td data-col="Mas &amp; Co" className="nos">{f.nos}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="nota">
            Precios en pesos argentinos publicados por Faro Studio (Fabián Serrudo, mayo de 2026,
            actualizado en agosto) y por Diseño Web Córdoba (octubre de 2025) en sus propios
            sitios. Un dominio .com.ar cuesta además unos $8.500 por año.
          </p>

          <h2>Qué incluyen los tres planes</h2>
          <ul>
            <li>El diseño, hecho para tu negocio. No es una plantilla con tu logo encima.</li>
            <li>El desarrollo completo: la página funcionando, rápida y lista para publicar.</li>
            <li>Que se vea bien en el celular, que es donde la va a abrir casi todo el mundo.</li>
            <li>Botón de WhatsApp, ubicación, horarios, tus fotos y tu información ordenada.</li>
            <li>El dominio se registra a tu nombre: la página es tuya, no nuestra.</li>
            <li>La ves terminada antes de pagar. Si no te gusta, no la pagás.</li>
          </ul>

          <h2>Qué va aparte, y por qué</h2>
          <p>
            Dos cosas, y solo si las necesitás. <b>Las plataformas de terceros</b>: si querés
            una tienda online con carrito, la suscripción a esa plataforma queda a tu nombre y la
            paga tu negocio, no nosotros. Los turnos y las reservas los hacemos nosotros y ya
            están en los planes. Y <b>el mantenimiento</b>: el dominio, el alojamiento,
            los respaldos y el soporte, que va aparte del plan, con el primer mes
            gratis. Si algún día lo cortás, el sitio puede salir de línea y se retoma cuando
            quieras.
          </p>

          <h2>Por qué no cuesta lo que cobra una agencia</h2>
          <p>
            Porque sacamos todo lo que encarece una página sin mejorarla. No hay oficina que
            pagar, no hay reuniones, no hay vendedor en el medio. Nos contás qué necesitás por
            WhatsApp, lo armamos con tus fotos y tu información, y lo ves terminado en tu celular
            antes de pagarla. Del otro lado contesta una persona.
          </p>

          <h2>Preguntas sobre el precio</h2>
          <div className="faq">
            {FAQ.map((p) => (
              <details key={p.q}>
                <summary>{p.q}</summary>
                <p>{p.a}</p>
              </details>
            ))}
          </div>

          <div className="acciones">
            <a className="boton lleno" href={WA} target="_blank" rel="noopener">
              Escribinos
            </a>
          </div>
          <p className="enlaces">
            <a href="/preguntas-frecuentes/">Todas las preguntas frecuentes</a>
            <a href="/pagina-web-gratis-o-pagada/">¿Gratis o pagada?</a>
            <a href="/pagina-web-para-restaurantes/">Para restaurantes</a>
            <a href="/pagina-web-para-inmobiliarias/">Para inmobiliarias</a>
            <a href="/pagina-web-para-alojamientos/">Para alojamientos</a>
          </p>
        </div>
      </div>
    </section>
  )
}
