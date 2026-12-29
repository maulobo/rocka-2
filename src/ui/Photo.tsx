const SIZES = { wide: [2000, 1250], half: [1400, 1045], tall: [900, 1240], mini: [1000, 625] } as const;

type Props = {
  name: string;
  alt: string;
  /** El recorte para pantallas anchas: a todo el ancho, o para ocupar dos tercios. */
  shape?: "wide" | "half";
  /** El recorte para pantallas angostas: vertical, o apaisado cuando lo que importa no entra en vertical. */
  compact?: "tall" | "mini";
  /** La foto que abre la página: se pide antes que nada. */
  priority?: boolean;
  className?: string;
};

/** Foto real, preparada con scripts/photos.py, con un recorte para cada forma de pantalla. */
export default function Photo({ name, alt, shape = "wide", compact = "tall", priority, className = "" }: Props) {
  const [width, height] = SIZES[shape];
  const [compactWidth, compactHeight] = SIZES[compact];
  return (
    <picture>
      <source
        media="(max-width: 759px), (orientation: portrait)"
        srcSet={`/fotos/${name}-${compact}.webp`}
        width={compactWidth}
        height={compactHeight}
      />
      <img
        src={`/fotos/${name}-${shape}.webp`}
        alt={alt}
        width={width}
        height={height}
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        className={`object-cover ${className}`}
      />
    </picture>
  );
}
