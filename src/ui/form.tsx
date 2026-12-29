import { createContext, useContext, useId, type ReactNode, type Ref } from "react";

/** Controles de formulario, pensados para ir sobre la hoja blanca (`Sheet`). */

const FieldContext = createContext<{ id: string; error?: string }>({ id: "" });

export function Sheet({ children, className = "" }: { children: ReactNode; className?: string }) {
  return (
    <div className={`rounded-[4px] bg-tiza p-[clamp(1.25rem,3.4vw,3.25rem)] text-tinta ${className}`}>{children}</div>
  );
}

type FieldProps = {
  label: string;
  /** Aclaración junto a la etiqueta, por ejemplo «opcional». */
  hint?: string;
  error?: string;
  /** Para conjuntos de botones, donde no hay un único campo que etiquetar. */
  group?: boolean;
  children: ReactNode;
};

export function Field({ label, hint, error, group, children }: FieldProps) {
  const id = useId();
  const text = (
    <>
      {label}
      {hint && <span className="font-normal text-tinta/75"> ({hint})</span>}
    </>
  );
  return (
    <FieldContext value={{ id, error }}>
      <div {...(group && { role: "group", "aria-labelledby": `${id}-label` })}>
        {group ? (
          <p id={`${id}-label`} className="mb-2.5 font-[650]">{text}</p>
        ) : (
          <label htmlFor={id} className="mb-2 block font-[650]">{text}</label>
        )}
        {children}
        {error && (
          <p id={`${id}-error`} className="mt-1.5 font-medium text-[#b3141f]">
            {error}
          </p>
        )}
      </div>
    </FieldContext>
  );
}

const INPUT =
  "block w-full rounded-[3px] border-2 border-tinta/45 bg-white px-3.5 py-3 text-tinta placeholder:text-tinta/65 focus-visible:border-plano focus-visible:outline-3 focus-visible:outline-offset-0 focus-visible:outline-plano/35 aria-invalid:border-[#b3141f]";

function useFieldProps() {
  const { id, error } = useContext(FieldContext);
  return { id, "aria-invalid": error ? true : undefined, "aria-describedby": error ? `${id}-error` : undefined };
}

type TextProps = { value: string; onChange: (value: string) => void; placeholder?: string };

export function TextInput({
  onChange,
  ref,
  ...rest
}: TextProps & {
  type?: "text" | "email";
  inputMode?: "numeric" | "decimal";
  autoComplete?: string;
  ref?: Ref<HTMLInputElement>;
}) {
  return <input type="text" {...useFieldProps()} {...rest} ref={ref} onChange={(e) => onChange(e.target.value)} className={INPUT} />;
}

export function TextArea({ onChange, ref, rows = 3, ...rest }: TextProps & { rows?: number; ref?: Ref<HTMLTextAreaElement> }) {
  return (
    <textarea {...useFieldProps()} {...rest} rows={rows} ref={ref} onChange={(e) => onChange(e.target.value)} className={INPUT} />
  );
}

export function Select({ value, onChange, options }: TextProps & { options: { value: string; label: string }[] }) {
  return (
    <select {...useFieldProps()} value={value} onChange={(e) => onChange(e.target.value)} className={INPUT}>
      {options.map((option) => (
        <option key={option.value} value={option.value}>{option.label}</option>
      ))}
    </select>
  );
}

export function Choice({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={onClick}
      className="rounded-[3px] px-4 py-2.5 font-[650] ring-2 ring-tinta/45 transition-colors ring-inset hover:ring-plano focus-visible:outline-plano aria-pressed:bg-plano aria-pressed:text-tiza aria-pressed:ring-plano"
    >
      {label}
    </button>
  );
}

const SUBMIT =
  "rounded-[3px] py-3.5 font-[650] transition-colors focus-visible:outline-plano disabled:invisible";

export function FormButton({
  children,
  variant = "primary",
  ...rest
}: { children: ReactNode; variant?: "primary" | "quiet" } & (
  | { type: "submit"; onClick?: never; disabled?: never }
  | { type?: "button"; onClick: () => void; disabled?: boolean }
)) {
  return (
    <button
      type="button"
      {...rest}
      className={`${SUBMIT} ${
        variant === "primary" ? "bg-rojo px-5 text-tiza hover:bg-tinta" : "underline underline-offset-4 hover:text-plano"
      }`}
    >
      {children}
    </button>
  );
}
