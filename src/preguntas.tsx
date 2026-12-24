import { Cabeza } from "./seo/Cabeza"
import { rutaPorId } from "./seo/rutas"
import { ldFaq, type Pregunta } from "./seo/ld"
import { Actualizado } from "./guias"
import { LISTA, PLANES } from "./Planes"

const WA = "https://wa.me/5493764615587?text=Hola%2C%20tengo%20una%20consulta"

/* Preguntas escritas como las hace la gente, con la respuesta directa en la
   primera oracion. Es lo que extraen los buscadores con IA y lo que lee una
   persona que llego con una duda concreta. Cada respuesta se sostiene sola,
   sin el contexto del resto. */

export const PREGUNTAS: Pregunta[] = [
  {
    q: "¿Cuánto cuesta hacer una página web para mi negocio?",
    a: `El precio es fijo y está publicado: ${LISTA}, según el plan. Elegís el plan antes de arrancar y no cambia después. Se paga en un solo pago, cuando la ves terminada.`,
  },
  {
    q: "¿Cuánto tarda?",
    a: "Días, no semanas: depende de lo que lleve la página y de cuándo nos pasás las fotos y la información. Si algo se demora es porque falta material, y te lo avisamos ese mismo día.",
  },
  {
    q: "¿Cómo se paga?",
    a: "En un solo pago, al final: la ves terminada en tu celular, en un link de prueba, y recién ahí la pagás. Si no te gusta, no pagás. No hay letra chica en eso.",
  },
  {
    q: "Ya tengo Instagram, ¿para qué necesito una página web?",
    a: "Porque cuando alguien te busca en Google aparece tu competencia, no vos. Instagram no sale en las búsquedas, no muestra precios ni horarios de forma clara, y el algoritmo decide quién te ve. La página es tuya, aparece cuando te buscan y ordena los pedidos que hoy contestás uno por uno.",
  },
  {
    q: "¿Dónde puedo hacer la página web de mi negocio?",
    a: "Tenés tres opciones: armarla vos en una plataforma como Wix o WordPress, contratar a un freelance o encargarla a un estudio de diseño web. Cambian el tiempo que ponés vos, el diseño y quién te contesta después. En Mas & Co la hacemos por WhatsApp para negocios de toda Argentina, con precio fijo y publicado.",
  },
  {
    q: "¿Cómo creo la página web de mi negocio?",
    a: "Hay dos caminos: crearla vos con una plataforma como Wix o WordPress, que tienen planes gratis con límites, o que te la haga alguien. Si te la hacemos nosotros, nos pasás fotos e información por WhatsApp, elegís uno de los tres planes con precio fijo y la ves terminada antes de pagarla.",
  },
  {
    q: "¿El dominio queda a mi nombre?",
    a: "Sí. El dominio se registra a tu nombre y, con el pago total, la página y su contenido son tuyos. Si un día querés llevártela a otro lado, podés.",
  },
  {
    q: "¿Qué pasa después de la entrega?",
    a: "Podés contratar el mantenimiento, que cubre el dominio, el alojamiento, los respaldos y el soporte. Va aparte del plan y el primer mes es gratis. Si lo interrumpís, el sitio puede salir de línea y se retoma cuando vos decidas.",
  },
  {
    q: "¿Hacen tiendas online, turnos o reservas?",
    a: `Sí. Los turnos, las reservas y los cotizadores los hacemos nosotros dentro de la página: vienen en la ${PLANES[1].nombre} y en la ${PLANES[2].nombre}. Para una tienda online con carrito integramos una plataforma de terceros; esa suscripción queda a tu nombre y va aparte.`,
  },
  {
    q: "¿Trabajan en todo el país?",
    a: "Sí. Todo el proceso es por WhatsApp: nos mandás la información, te mostramos avances y la página queda publicada sin que nadie tenga que viajar.",
  },
  {
    q: "¿Qué tengo que mandar para empezar?",
    a: "Fotos de tu negocio o de lo que vendés, los textos o la información que quieras que aparezca (precios, horarios, ubicación, cómo te contactan) y el logo si tenés. Si no tenés fotos buenas, te decimos cómo sacarlas con el celular.",
  },
  {
    q: "¿Puedo arrepentirme después de contratar?",
    a: "Sí. Por la Ley 24.240 de Defensa del Consumidor podés arrepentirte dentro de los 10 días corridos de contratado el servicio, sin dar motivo. Si el trabajo ya arrancó a tu pedido, se descuenta la parte proporcional de lo hecho.",
  },
  {
    q: "¿Quiénes hacen la página?",
    a: "El equipo de Mas & Co, la rama de tecnología del grupo Mas, una familia que construye desde 2010 con CMD y Mas & Sons. Del otro lado del WhatsApp contesta una persona, no un formulario.",
  },
]

export function Preguntas() {
  return (
    <section className="pagina">
      <Cabeza ruta={rutaPorId("preguntas")} ld={[ldFaq(PREGUNTAS)]} />
      <div className="eje">
        <p className="miga">
          <a href="/">Inicio</a> · Preguntas frecuentes
        </p>
        <h1 className="titulo">Preguntas frecuentes.</h1>
        <p className="respuesta">
          Lo que nos preguntan antes de encargar una página, contestado como lo contestaríamos
          por WhatsApp: directo y sin vueltas.
        </p>
        <Actualizado iso={rutaPorId("preguntas").actualizado} />

        <div className="prosa">
          <div className="faq">
            {PREGUNTAS.map((p) => (
              <details key={p.q}>
                <summary>{p.q}</summary>
                <p>{p.a}</p>
              </details>
            ))}
          </div>

          <div className="acciones">
            <a className="boton lleno" href={WA} target="_blank" rel="noopener">
              Hacenos la tuya
            </a>
          </div>
          <p className="enlaces">
            <a href="/precios/">Cuánto cuesta una página web</a>
            <a href="/pagina-web-gratis-o-pagada/">¿Página web gratis o pagada?</a>
            <a href="/pagina-web-o-instagram/">¿Página web o Instagram?</a>
            <a href="/quienes-somos/">Quiénes somos</a>
            <a href="/terminos/">Términos y condiciones</a>
          </p>
        </div>
      </div>
    </section>
  )
}
