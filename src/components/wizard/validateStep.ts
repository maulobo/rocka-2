import type { WizardData } from "../../lib/wizardWhatsapp";

/** Lo que falta completar en un paso. Vacío si se puede avanzar. */
export function validateStep(step: number, data: WizardData): string[] {
  const errs: string[] = [];
  if (step === 0) {
    if (!data.tipo) errs.push("Elegí el tipo de equipo");
    if (!data.servicio) errs.push("Elegí si es alquiler o compra");
    if (data.tipo === "piletas" && !data.tipoPileta) errs.push("Elegí el tipo de pileta");
    if (data.tipo === "piletas" && !data.cantidadPiletas) errs.push("Indicá la cantidad");
    if (data.tipo === "bombas" && !data.cantidadBombas) errs.push("Indicá la cantidad");
  }
  if (step === 1) {
    if (!data.empresa) errs.push("Falta el nombre de la empresa");
    if (!data.contacto) errs.push("Falta el nombre del contacto");
    if (!data.fecha) errs.push("Falta la fecha");
  }
  if (step === 2 && data.tipo === "piletas") {
    if (!data.capacidad) errs.push("Elegí la capacidad");
    if (!data.espesorChapas) errs.push("Elegí el espesor de chapas");
    if (!data.entradasPulgadas) errs.push("Elegí el tamaño de entradas");
    if (!data.salidasPulgadas) errs.push("Elegí el tamaño de salidas");
  }
  if (step === 2 && data.tipo === "bombas") {
    if (!data.fluidoBomba) errs.push("Elegí el tipo de fluido");
    if (!data.potenciaHP) errs.push("Indicá la potencia");
    if (!data.entradaBomba) errs.push("Indicá la entrada");
    if (!data.salidaBomba) errs.push("Indicá la salida");
    if (!data.requiereTransporte) errs.push("Indicá si requiere transporte");
  }
  if (step === 2 && data.tipo === "cisternas") {
    if (!data.tipoFluidoCisterna) errs.push("Elegí el tipo de fluido");
    if (!data.capacidadCisterna) errs.push("Indicá la capacidad");
    if (!data.salidasCisterna) errs.push("Elegí el tipo de salida");
    if (!data.motoresCisterna) errs.push("Elegí la potencia del motor");
    if (!data.requiereTransporte) errs.push("Indicá si requiere transporte");
  }
  if (step === 3 && data.tipo === "piletas") {
    if (!data.tipoEntrada) errs.push("Elegí el tipo de entrada");
    if (!data.escalera) errs.push("Elegí el tipo de escalera");
    if (!data.techo) errs.push("Elegí el tipo de techo");
    if (!data.tipoValvula) errs.push("Elegí el tipo de válvula");
  }
  if (step === 4 && data.tipo === "piletas") {
    if (!data.requiereTransporte) errs.push("Indicá si requiere transporte");
    if (data.tipoPileta === "Agitacion" && !data.motoresHP) errs.push("Elegí la potencia del motor");
    if (data.tipoPileta === "Acumulacion" && !data.tipoFluido) errs.push("Elegí el tipo de fluido");
    if (data.tipoPileta === "Acumulacion" && !data.interconexion) errs.push("Indicá si requiere interconexión");
  }
  return errs;
}
