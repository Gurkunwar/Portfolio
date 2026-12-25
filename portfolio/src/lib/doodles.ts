import type { Point } from './shapes';

const corners = (points: [number, number][]) => points.map(([x, y]) => ({ x, y }));
const around = (count: number, at: (angle: number, i: number) => Point) =>
  Array.from({ length: count }, (_, i) => at((i / count) * Math.PI * 2, i));

/** Part of a circle, anticlockwise on screen, with angles in degrees. */
const arc = (x: number, y: number, radius: number, from: number, to: number) =>
  Array.from({ length: 12 }, (_, i) => {
    const angle = ((from + ((to - from) * i) / 11) * Math.PI) / 180;
    return { x: x + radius * Math.cos(angle), y: y + radius * Math.sin(angle) };
  });

/** Ready-made drawings, about 80 pixels wide and centred on zero. */
const doodles = [
  // Cloud: a flat base, then three round puffs from right to left
  [
    { x: -30, y: 26 },
    { x: 30, y: 26 },
    ...arc(30, 10, 16, 80, -60),
    ...arc(6, -8, 23, 10, -160),
    ...arc(-28, 9, 17, -70, -260),
  ],
  // Box
  corners([[-34, -31], [35, -32], [36, 31], [-33, 32]]),
  // Star
  around(10, (angle, i) => ({ x: Math.sin(angle) * (i % 2 ? 19 : 44), y: -Math.cos(angle) * (i % 2 ? 19 : 44) })),
  // Circle
  around(30, (angle) => ({ x: 34 * Math.cos(angle), y: 33 * Math.sin(angle) })),
  // Squiggle
  Array.from({ length: 40 }, (_, i) => ({ x: i * 3.3 - 65, y: Math.sin(i / 2.6) * 18 })),
  // Triangle
  corners([[0, -40], [43, 34], [-42, 35]]),
];

/** The nth doodle at a point on the page, drawn with a slightly unsteady hand. */
export function doodle(n: number, { x, y }: Point): Point[] {
  const shape = doodles[n % doodles.length];
  const line = shape === doodles[4] ? shape : [...shape, shape[0]];
  const wobble = () => (Math.random() - 0.5) * 1.6;
  return line.flatMap((point, i) => {
    if (i === 0) return [{ x: x + point.x, y: y + point.y }];
    const from = line[i - 1];
    const steps = Math.ceil(Math.hypot(point.x - from.x, point.y - from.y) / 6);
    return Array.from({ length: steps }, (_, step) => {
      const along = (step + 1) / steps;
      return { x: x + from.x + (point.x - from.x) * along + wobble(), y: y + from.y + (point.y - from.y) * along + wobble() };
    });
  });
}
