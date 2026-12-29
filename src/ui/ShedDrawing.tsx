import { useEffect, useRef } from "react";
import { watchVisible } from "../lib/watchVisible";

type Point = [x: number, y: number, z: number];

const WIDTH = 24;
const EAVE = 7;
const RIDGE = 10.5;
const BAY = 6;
const FRAMES = 8;
const LENGTH = BAY * (FRAMES - 1);

/** Un ojo a la altura de una persona parada en la entrada, apenas corrida del centro. */
const EYE: Point = [6, 1.7, -13];
/** Hacia dónde mira, en radianes desde el eje largo de la nave. */
const HEADING = 0.12;
const SCALE = 450;

function project([x, y, z]: Point): [x: number, y: number] {
  const dx = x - EYE[0];
  const dz = z - EYE[2];
  const depth = dx * Math.sin(HEADING) + dz * Math.cos(HEADING);
  const side = dx * Math.cos(HEADING) - dz * Math.sin(HEADING);
  return [(side / depth) * SCALE, (-(y - EYE[1]) / depth) * SCALE];
}

const line = (...points: Point[]) =>
  `M${points.map((point) => project(point).map((n) => n.toFixed(1)).join(" ")).join("L")}`;

const frame = (z: number): Point[] => [[0, 0, z], [0, EAVE, z], [WIDTH / 2, RIDGE, z], [WIDTH, EAVE, z], [WIDTH, 0, z]];
const frames = Array.from({ length: FRAMES }, (_, i) => line(...frame(i * BAY)));

/** Largueros: por las dos paredes, del piso al alero, y por el techo hasta la cumbrera. */
const walls = [0, 0.5, 1].flatMap((t) => [0, WIDTH].map((x) => [x, EAVE * t]));
const roof = [1 / 3, 2 / 3, 1, 4 / 3, 5 / 3].map((t) => [(WIDTH / 2) * t, EAVE + (RIDGE - EAVE) * (1 - Math.abs(1 - t))]);
const long = [...walls, ...roof].map(([x, y]) => line([x, y, 0], [x, y, LENGTH]));

/** El primer pórtico es el que más ocupa: el dibujo mide lo que mide él. */
const [left, top, right, bottom] = frame(0)
  .map(project)
  .reduce(([l, t, r, b], [x, y]) => [Math.min(l, x), Math.min(t, y), Math.max(r, x), Math.max(b, y)], [Infinity, Infinity, -Infinity, -Infinity]);
const VIEW_BOX = [left - 3, top - 3, right - left + 6, bottom - top + 6].map((n) => n.toFixed(1)).join(" ");

type Props = { className?: string; /** Ya dibujada, sin animación. */ still?: boolean };

/** Una nave industrial en alambre. Se dibuja sola al entrar en pantalla: primero los pórticos. */
export default function ShedDrawing({ className = "", still = false }: Props) {
  const svg = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (still) return;
    const element = svg.current!;
    return watchVisible(element, (visible) => visible && element.setAttribute("data-drawn", ""), { threshold: 0.3 });
  }, [still]);

  return (
    <svg ref={svg} data-drawn={still ? "" : undefined} viewBox={VIEW_BOX} aria-hidden="true" className={`group ${className}`}>
      {[...frames, ...long].map((d, i) => (
        <path
          key={d}
          d={d}
          pathLength={1}
          fill="none"
          stroke="currentColor"
          strokeWidth={i < FRAMES ? 3.4 : 1.7}
          strokeLinejoin="round"
          strokeDasharray={1}
          style={{ transitionDelay: `${i < FRAMES ? i * 110 : 900 + (i - FRAMES) * 45}ms` }}
          className="transition-[stroke-dashoffset] duration-700 ease-out [stroke-dashoffset:1] group-data-drawn:[stroke-dashoffset:0]"
        />
      ))}
    </svg>
  );
}
