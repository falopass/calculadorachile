import { textLinkClass } from '@/app/conversor/styles';

export default function RequisitosRevision() {
  return (
    <section aria-labelledby="documentos-revision">
      <h2 id="documentos-revision" className="mb-3 text-2xl font-bold">
        Documentos que debes llevar y casos especiales
      </h2>
      <ul className="list-disc space-y-2 pl-5">
        <li>
          <strong>Padrón (Certificado de Inscripción):</strong> acredita los datos del vehículo
          (motor, chasis y propietario); te servirá en planta y ante cualquier fiscalización en
          ruta.
        </li>
        <li>
          <strong>Permiso de circulación anterior:</strong> se solicita solo si hace falta
          información que no figura en los demás documentos; no se exige a vehículos nuevos.
        </li>
        <li>
          <strong>Certificado de revisión técnica y de emisiones anteriores:</strong> si extraviaste
          el de revisión técnica, lleva una declaración jurada simple; si falta el de emisiones, un
          certificado de anotaciones vigentes (CAV).
        </li>
        <li>
          <strong>SOAP vigente:</strong> aunque la planta revisa el estado mecánico y de gases,
          necesitas tener el seguro obligatorio al día para circular legalmente hasta la PRT y luego
          renovar tu permiso de circulación.
        </li>
        <li>
          <strong>Vehículos nuevos homologados (CHI):</strong> no realizan revisión técnica el
          primer año. Lleva tu Certificado de Homologación Individual cuando llegue la fecha de
          vencimiento impresa en él (generalmente a los 2 o 3 años según inscripción y patente).
        </li>
      </ul>
      <p className="mt-4">
        <strong>Reserva de hora online:</strong> casi todas las concesionarias permiten agendar
        tramo horario por internet desde su propio sitio o a través de{' '}
        <a className={textLinkClass} href="https://www.prt.cl/">
          prt.cl
        </a>
        , lo que ahorra esperas largas a fin de mes.
      </p>
      <p className="mt-3">
        Circular con la revisión técnica vencida es una infracción grave de la Ley de Tránsito, con
        multa de 1 a 1,5 UTM y eventual retiro de circulación del vehículo.
      </p>
      <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-2">
        <li>
          <a
            className={textLinkClass}
            href="https://www.chileatiende.gob.cl/fichas/23978-revision-tecnica-de-vehiculos-motorizados"
          >
            Documentos y trámite en ChileAtiende
          </a>
        </li>
        <li>
          <a className={textLinkClass} href="https://www.bcn.cl/leychile/navegar?idNorma=1007469">
            Ley de Tránsito (arts. 200 y 204)
          </a>
        </li>
      </ul>
    </section>
  );
}
