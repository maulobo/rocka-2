import { useEffect, useRef, useState } from "react";
import { watchVisible } from "../lib/watchVisible";
import type { EquipmentKind } from "../scene/equipmentModels";

type Props = {
  kind: EquipmentKind;
  /** Tamaño frente a los otros del mismo tipo, de 0 a 1. */
  scale?: number;
  /** Milisegundos de espera, para que los de una misma fila no arranquen todos juntos. */
  delay?: number;
  className?: string;
};

/**
 * Un equipo en plano que se vuelve real la primera vez que queda a la vista, y así se queda.
 * No depende del mouse.
 */
export default function BlueprintImage({ kind, scale = 1, delay = 0, className = "" }: Props) {
  const frame = useRef<HTMLDivElement>(null);
  const solid = useRef<HTMLImageElement>(null);
  const [built, setBuilt] = useState(false);

  // Tapada por el corte, el navegador la da por fuera de pantalla y no la baja: se le pide un poco antes de llegar.
  useEffect(
    () =>
      watchVisible(frame.current!, (near) => near && (solid.current!.loading = "eager"), { rootMargin: "120% 0px" }),
    [],
  );

  useEffect(() => {
    if (built) return;
    let watching = true;
    const unwatch = watchVisible(
      frame.current!,
      async (visible) => {
        if (!visible) return;
        await solid.current!.decode().catch(() => {});
        if (watching) setBuilt(true);
      },
      { rootMargin: "0px 0px -30% 0px" },
    );
    return () => {
      watching = false;
      unwatch();
    };
  }, [built]);

  const image = "absolute inset-0 size-full origin-[50%_85%] object-contain";
  const size = { scale: String(scale) };
  return (
    <div ref={frame} className={`relative aspect-4/3 ${className}`}>
      <img src={`/equipment/${kind}-line.webp`} alt="" width={960} height={720} loading="lazy" className={image} style={size} />
      <div
        data-build
        className="absolute inset-0 bg-plano motion-safe:corte motion-safe:[--franja:0.6rem] motion-safe:[--sesgo:48.75%] motion-safe:transition-[--in] motion-safe:duration-[1100ms] motion-safe:ease-[cubic-bezier(.6,0,.2,1)]"
        style={{ "--in": built ? 1 : 0, transitionDelay: `${delay}ms` } as React.CSSProperties}
      >
        <img ref={solid} src={`/equipment/${kind}-solid.webp`} alt="" width={960} height={720} loading="lazy" className={image} style={size} />
      </div>
    </div>
  );
}
