import type { TipoEquipo, WizardData } from "../../lib/wizardWhatsapp";
import { Choice, Field, TextArea, TextInput } from "../../ui/form";

export type SetFn = <K extends keyof WizardData>(key: K, value: WizardData[K]) => void;
type StepProps = { data: WizardData; set: SetFn };

/** Cómo se muestra cada valor. En el mensaje de WhatsApp viajan como siempre, sin tildes. */
const SHOWN: Record<string, string> = {
  Acumulacion: "Acumulación",
  Agitacion: "Agitación",
  Esferica: "Esférica",
  Si: "Sí",
  alquiler: "Alquiler",
  compra: "Compra",
};

function BtnGroup({
  options,
  value,
  onChange,
  required = false,
}: {
  options: string[];
  value: string;
  onChange: (value: string) => void;
  /** Siempre queda uno elegido: tocar el activo no lo saca. */
  required?: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <Choice
          key={option}
          label={SHOWN[option] ?? option}
          active={value === option}
          onClick={() => onChange(value === option && !required ? "" : option)}
        />
      ))}
    </div>
  );
}

function CheckToggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (value: boolean) => void }) {
  return <Choice label={label} active={checked} onClick={() => onChange(!checked)} />;
}

const TIPOS: { value: TipoEquipo; label: string }[] = [
  { value: "piletas", label: "Piletas" },
  { value: "bombas", label: "Bombas centrífugas" },
  { value: "cisternas", label: "Cisternas" },
];

export function StepTipoEquipo({ data, set }: StepProps) {
  return (
    <div className="flex flex-col gap-7">
      <Field group label="Tipo de equipo">
        <div className="flex flex-wrap gap-2">
          {TIPOS.map(({ value, label }) => (
            <Choice key={value} label={label} active={data.tipo === value} onClick={() => set("tipo", value)} />
          ))}
        </div>
      </Field>
      <Field group label="Servicio">
        <BtnGroup required options={["alquiler", "compra"]} value={data.servicio} onChange={(v) => set("servicio", v)} />
      </Field>
      {data.tipo === "piletas" && (
        <>
          <Field group label="Tipo de pileta">
            <BtnGroup
              options={["Acumulacion", "Agitacion", "Ensayo"]}
              value={data.tipoPileta}
              onChange={(v) => set("tipoPileta", v)}
            />
          </Field>
          <Field label="Cantidad de equipos">
            <TextInput
              value={data.cantidadPiletas}
              onChange={(v) => set("cantidadPiletas", v)}
              inputMode="decimal"
              placeholder="Ej: 2"
            />
          </Field>
        </>
      )}
      {data.tipo === "bombas" && (
        <Field label="Cantidad de equipos">
          <TextInput
            value={data.cantidadBombas}
            onChange={(v) => set("cantidadBombas", v)}
            inputMode="decimal"
            placeholder="Ej: 1"
          />
        </Field>
      )}
    </div>
  );
}

export function StepDatos({ data, set }: StepProps) {
  return (
    <div className="flex flex-col gap-7">
      <Field label="Nombre de la empresa">
        <TextInput
          value={data.empresa}
          onChange={(v) => set("empresa", v)}
          autoComplete="organization"
        />
      </Field>
      <Field label="Nombre del contacto">
        <TextInput
          value={data.contacto}
          onChange={(v) => set("contacto", v)}
          autoComplete="name"
        />
      </Field>
      <Field label="Fecha de solicitud">
        <TextInput
          value={data.fecha}
          onChange={(v) => set("fecha", v)}
          placeholder="DD/MM/AAAA"
        />
      </Field>
    </div>
  );
}

export function StepPiletaEspecs({ data, set }: StepProps) {
  return (
    <div className="flex flex-col gap-7">
      <Field group label="Capacidad en m³">
        <BtnGroup
          options={["40", "50", "60", "70", "80"]}
          value={data.capacidad}
          onChange={(v) => set("capacidad", v)}
        />
      </Field>
      <Field group label="Espesor de chapas">
        <BtnGroup
          options={['1/4"', '3/16"']}
          value={data.espesorChapas}
          onChange={(v) => set("espesorChapas", v)}
        />
      </Field>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
        <Field group label="Entradas en pulgadas">
          <BtnGroup
            options={['3"', '4"', '6"', '8"']}
            value={data.entradasPulgadas}
            onChange={(v) => set("entradasPulgadas", v)}
          />
        </Field>
        <Field label="Cantidad de entradas" hint="opcional">
          <TextInput
            value={data.cantidadEntradas}
            onChange={(v) => set("cantidadEntradas", v)}
            inputMode="decimal"
            placeholder="Ej: 2"
          />
        </Field>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
        <Field group label="Salidas en pulgadas">
          <BtnGroup
            options={['3"', '4"', '6"']}
            value={data.salidasPulgadas}
            onChange={(v) => set("salidasPulgadas", v)}
          />
        </Field>
        <Field label="Cantidad de salidas" hint="opcional">
          <TextInput
            value={data.cantidadSalidas}
            onChange={(v) => set("cantidadSalidas", v)}
            inputMode="decimal"
            placeholder="Ej: 1"
          />
        </Field>
      </div>
    </div>
  );
}

export function StepPiletaConfig({ data, set }: StepProps) {
  return (
    <div className="flex flex-col gap-7">
      <Field group label="Tipo de entrada">
        <BtnGroup
          options={["Cuello de cisne", "Gas Buster"]}
          value={data.tipoEntrada}
          onChange={(v) => set("tipoEntrada", v)}
        />
      </Field>
      <Field group label="Escalera">
        <BtnGroup
          options={["45°", "90°", "Indistinto"]}
          value={data.escalera}
          onChange={(v) => set("escalera", v)}
        />
      </Field>
      <Field group label="Techo">
        <BtnGroup
          options={["Cerrado", "Abierto"]}
          value={data.techo}
          onChange={(v) => set("techo", v)}
        />
      </Field>
      <Field group label="Tipo de válvula">
        <BtnGroup
          options={["Wafer", "Esferica", "Fly"]}
          value={data.tipoValvula}
          onChange={(v) => set("tipoValvula", v)}
        />
      </Field>
      <Field group label="Accesorios" hint="opcional">
        <div className="flex flex-wrap gap-2">
          <CheckToggle
            label="Punto radar"
            checked={data.puntoRadar}
            onChange={(v) => set("puntoRadar", v)}
          />
          <CheckToggle
            label="Arrestallama"
            checked={data.arrestallama}
            onChange={(v) => set("arrestallama", v)}
          />
          <CheckToggle
            label="Bandeja ecológica"
            checked={data.bandejaEcologica}
            onChange={(v) => set("bandejaEcologica", v)}
          />
        </div>
      </Field>
    </div>
  );
}

export function StepPiletaFinales({ data, set }: StepProps) {
  const ensayoConSi =
    data.zaranda === "Si" || data.golpeador === "Si" || data.espumigeno === "Si";

  return (
    <div className="flex flex-col gap-7">
      {data.tipoPileta === "Agitacion" && (
        <Field group label="Motores">
          <BtnGroup
            options={["7.5 HP", "10 HP", "No aplica"]}
            value={data.motoresHP}
            onChange={(v) => set("motoresHP", v)}
          />
        </Field>
      )}

      {data.tipoPileta === "Acumulacion" && (
        <>
          <Field group label="Tipo de fluido">
            <BtnGroup
              options={["Lodo", "Agua", "No aplica"]}
              value={data.tipoFluido}
              onChange={(v) => set("tipoFluido", v)}
            />
          </Field>
          <Field group label="Interconexión">
            <BtnGroup
              options={["Si", "No", "No aplica"]}
              value={data.interconexion}
              onChange={(v) => set("interconexion", v)}
            />
          </Field>
        </>
      )}

      {data.tipoPileta === "Ensayo" && (
        <>
          {(
            [
              ["zaranda", "Zaranda"],
              ["golpeador", "Golpeador"],
              ["espumigeno", "Espumígeno"],
            ] as const
          ).map(([field, label]) => (
            <Field key={field} group label={label} hint="opcional">
              <BtnGroup options={["Si", "No", "No aplica"]} value={data[field]} onChange={(v) => set(field, v)} />
            </Field>
          ))}
          {ensayoConSi && (
            <Field label="Características, capacidad y dimensiones" hint="opcional">
              <TextArea
                value={data.especCaracteristicas}
                onChange={(v) => set("especCaracteristicas", v)}
                placeholder="Si aplica"
              />
            </Field>
          )}
        </>
      )}

      <Field group label="Requiere transporte">
        <BtnGroup
          options={["Si", "No"]}
          value={data.requiereTransporte}
          onChange={(v) => set("requiereTransporte", v)}
        />
      </Field>
      <Field label="Observaciones" hint="opcional">
        <TextArea
          value={data.observaciones}
          onChange={(v) => set("observaciones", v)}
          placeholder="Cualquier otro requisito o detalle"
        />
      </Field>
      <Field label="Certificaciones adicionales" hint="opcional">
        <TextArea
          value={data.certificaciones}
          onChange={(v) => set("certificaciones", v)}
          placeholder="Además del certificado de estanqueidad"
        />
      </Field>
    </div>
  );
}

export function StepBombaEspecs({ data, set }: StepProps) {
  return (
    <div className="flex flex-col gap-7">
      <Field group label="Tipo de fluido">
        <BtnGroup
          options={["Lodo", "Agua"]}
          value={data.fluidoBomba}
          onChange={(v) => set("fluidoBomba", v)}
        />
      </Field>
      <Field label="Potencia en HP">
        <TextInput
          value={data.potenciaHP}
          onChange={(v) => set("potenciaHP", v)}
          inputMode="decimal"
          placeholder="Ej: 15"
        />
      </Field>
      <div className="grid grid-cols-2 gap-7">
        <Field label="Entrada en pulgadas">
          <TextInput
            value={data.entradaBomba}
            onChange={(v) => set("entradaBomba", v)}
            inputMode="decimal"
            placeholder="Ej: 4"
          />
        </Field>
        <Field label="Salida en pulgadas">
          <TextInput
            value={data.salidaBomba}
            onChange={(v) => set("salidaBomba", v)}
            inputMode="decimal"
            placeholder="Ej: 3"
          />
        </Field>
      </div>
      <Field group label="Bandeja ecológica" hint="opcional">
        <div className="flex gap-2">
          <CheckToggle
            label="Incluir bandeja ecológica"
            checked={data.bandejaEcologicaBomba}
            onChange={(v) => set("bandejaEcologicaBomba", v)}
          />
        </div>
      </Field>
      <Field group label="Requiere transporte">
        <BtnGroup
          options={["Si", "No"]}
          value={data.requiereTransporte}
          onChange={(v) => set("requiereTransporte", v)}
        />
      </Field>
      <Field label="Observaciones" hint="opcional">
        <TextArea
          value={data.observaciones}
          onChange={(v) => set("observaciones", v)}
          placeholder="Otros requisitos o detalles"
        />
      </Field>
    </div>
  );
}

export function StepCisternaEspecs({ data, set }: StepProps) {
  return (
    <div className="flex flex-col gap-7">
      <Field group label="Tipo de fluido">
        <BtnGroup
          options={["Agua", "Gasoil"]}
          value={data.tipoFluidoCisterna}
          onChange={(v) => set("tipoFluidoCisterna", v)}
        />
      </Field>
      <Field label="Capacidad en m³">
        <TextInput
          value={data.capacidadCisterna}
          onChange={(v) => set("capacidadCisterna", v)}
          inputMode="decimal"
          placeholder="Ej: 10"
        />
      </Field>
      <Field group label="Salidas">
        <BtnGroup
          options={["Surtidor", '1"']}
          value={data.salidasCisterna}
          onChange={(v) => set("salidasCisterna", v)}
        />
      </Field>
      <Field group label="Motores">
        <BtnGroup
          options={["0.5 HP", "1 HP"]}
          value={data.motoresCisterna}
          onChange={(v) => set("motoresCisterna", v)}
        />
      </Field>
      <Field group label="Bandeja ecológica" hint="opcional">
        <div className="flex gap-2">
          <CheckToggle
            label="Incluir bandeja ecológica"
            checked={data.bandejaEcologicaCisterna}
            onChange={(v) => set("bandejaEcologicaCisterna", v)}
          />
        </div>
      </Field>
      <Field group label="Requiere transporte">
        <BtnGroup
          options={["Si", "No"]}
          value={data.requiereTransporte}
          onChange={(v) => set("requiereTransporte", v)}
        />
      </Field>
      <Field label="Certificaciones adicionales" hint="opcional">
        <TextArea
          value={data.certificaciones}
          onChange={(v) => set("certificaciones", v)}
          placeholder="Además del certificado de estanqueidad"
        />
      </Field>
      <Field label="Observaciones" hint="opcional">
        <TextArea
          value={data.observaciones}
          onChange={(v) => set("observaciones", v)}
          placeholder="Otros requisitos o detalles"
        />
      </Field>
    </div>
  );
}
