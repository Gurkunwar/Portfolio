export interface Point {
  x: number;
  y: number;
}

export interface Box {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export interface Shape extends Point {
  angle: number;
  ink: number;
  closed: boolean;
  /** The drawn line, measured from the centre. */
  outline: Point[];
  /** How far the furthest bead is from the centre. */
  reach: number;
  /** Beads along the line. They carry the physics: where they belong, where they are, where they were. */
  home: Point[];
  beads: Point[];
  before: Point[];
  /** Steps since the shape last got anywhere, measured from `anchor`. */
  still: number;
  anchor: Point & { angle: number };
  sinceSplash: number;
}

export const BEAD = 4;
const GRAVITY = 0.16;
const TOP_SPEED = 14;
const PASSES = 4;
const GRIP = 0.2;
const STIFFNESS = 0.4;
const ASLEEP = 40;
const POINTER = 20;

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const centreOf = (points: Point[]) => ({
  x: points.reduce((sum, { x }) => sum + x, 0) / points.length,
  y: points.reduce((sum, { y }) => sum + y, 0) / points.length,
});

/** Points at an even spacing along a line. */
function beadsAlong(line: Point[], spacing: number) {
  const beads = [line[0]];
  let carried = 0;
  for (let i = 1; i < line.length; i++) {
    const [a, b] = [line[i - 1], line[i]];
    const length = distance(a, b);
    for (let along = spacing - carried; along <= length; along += spacing) {
      beads.push({ x: a.x + ((b.x - a.x) * along) / length, y: a.y + ((b.y - a.y) * along) / length });
    }
    carried = (carried + length) % spacing;
  }
  return beads;
}

function isInside({ x, y }: Point, outline: Point[]) {
  let inside = false;
  for (let i = 0, j = outline.length - 1; i < outline.length; j = i++) {
    const [a, b] = [outline[i], outline[j]];
    if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) inside = !inside;
  }
  return inside;
}

/**
 * A small physics world for hand-drawn lines. Each shape is a string of beads: the beads move and collide on their own
 * (Verlet integration), then the shape is fitted back over them so it stays rigid (shape matching, Müller et al. 2005).
 * Call `step` 120 times a second.
 */
export class World {
  shapes: Shape[] = [];
  /** Things to land on, in the same coordinates as the shapes. */
  boxes: Box[] = [];
  width = Infinity;
  /** The oldest shape goes when there are more than this. */
  most = 30;
  floor = Infinity;
  /** The mouse is solid: it knocks shapes out of the way. */
  pointer?: Point;
  held?: { shape: Shape; grip: Point; target: Point };
  onSplash?: (at: Point, ink: number) => void;

  /** Turns a drawn line into a falling shape. Returns nothing for a dot. */
  add(line: Point[], ink = 0) {
    const length = line.reduce((sum, point, i) => sum + (i ? distance(point, line[i - 1]) : 0), 0);
    if (length < 24) return undefined;
    const closed = length > 90 && distance(line[0], line.at(-1)!) < Math.max(30, length * 0.15);
    const path = closed ? [...line, line[0]] : line;
    const beads = beadsAlong(path, Math.max(10, length / 70));
    const centre = centreOf(beads);
    const local = ({ x, y }: Point) => ({ x: x - centre.x, y: y - centre.y });
    const shape: Shape = {
      ...centre,
      angle: 0,
      ink,
      closed,
      outline: path.map(local),
      reach: Math.max(...beads.map((bead) => distance(bead, centre))),
      home: beads.map(local),
      beads: beads.map((bead) => ({ ...bead })),
      before: beads.map((bead) => ({ ...bead })),
      still: 0,
      anchor: { ...centre, angle: 0 },
      sinceSplash: 0,
    };
    this.shapes.push(shape);
    if (this.shapes.length > this.most) this.shapes.shift();
    return shape;
  }

  at(point: Point, slack = 18) {
    return this.shapes.findLast(
      (shape) => shape.beads.some((bead) => distance(bead, point) < slack) || (shape.closed && isInside(point, shape.beads)),
    );
  }

  wake() {
    for (const shape of this.shapes) shape.still = 0;
  }

  get resting() {
    return this.shapes.every(({ still }) => still >= ASLEEP);
  }

  step() {
    const awake = this.shapes.filter(({ still }) => still < ASLEEP);
    for (const shape of awake) this.#move(shape);
    for (let pass = 0; pass < PASSES; pass++) {
      for (const shape of awake) {
        for (const other of this.shapes) {
          if (other !== shape && distance(shape, other) < shape.reach + other.reach + BEAD * 2) this.#separate(shape, other);
        }
        if (this.held?.shape !== shape) this.#land(shape);
        this.#fit(shape);
      }
    }
    for (const shape of awake) {
      const { x, y, angle, anchor } = shape;
      if (this.held?.shape === shape || distance(shape, anchor) > 1 || Math.abs(angle - anchor.angle) > 0.02) {
        shape.anchor = { x, y, angle };
        shape.still = 0;
      } else shape.still++;
      shape.sinceSplash++;
    }
  }

  #move(shape: Shape) {
    const limit = (speed: number) => Math.min(TOP_SPEED, Math.max(-TOP_SPEED, speed));
    shape.beads.forEach((bead, i) => {
      const before = shape.before[i];
      const speed = { x: (bead.x - before.x) * 0.995, y: (bead.y - before.y) * 0.995 };
      before.x = bead.x;
      before.y = bead.y;
      bead.x += limit(speed.x);
      bead.y += limit(speed.y + GRAVITY);
    });

    if (this.held?.shape === shape) {
      const { grip, target } = this.held;
      const pull = { x: target.x - grip.x - shape.x, y: target.y - grip.y - shape.y };
      shape.beads.forEach((bead, i) => {
        bead.x += pull.x * 0.12;
        bead.y += pull.y * 0.12;
        // Half the pull becomes speed, so letting go throws it.
        shape.before[i].x += pull.x * 0.06;
        shape.before[i].y += pull.y * 0.06 + GRAVITY * 0.6;
      });
    } else if (this.pointer) {
      for (const bead of shape.beads) {
        const gap = distance(bead, this.pointer);
        if (gap >= POINTER || gap === 0) continue;
        const push = ((POINTER - gap) / gap) * 0.5;
        bead.x += (bead.x - this.pointer.x) * push;
        bead.y += (bead.y - this.pointer.y) * push;
      }
    }
  }

  /** Pushes two shapes apart, both where their lines touch and where one has got inside the other. */
  #separate(shape: Shape, other: Shape) {
    const asleep = other.still >= ASLEEP;
    const { beads, before } = other;
    let deepest = { x: 0, y: 0 };
    shape.beads.forEach((bead, index) => {
      if (distance(bead, other) > other.reach + BEAD * 2) return;
      const inside = other.closed && isInside(bead, beads);
      // The closest point on the other line, and how far along its segment that is. A bead that got inside leaves by the
      // edge it came in through, which is the one closest to where it was before.
      const from = inside ? shape.before[index] : bead;
      let gap = Infinity;
      let segment = 0;
      let along = 0;
      for (let i = 0; i < beads.length - (other.closed ? 0 : 1); i++) {
        const [a, b] = [beads[i], beads[(i + 1) % beads.length]];
        const [dx, dy] = [b.x - a.x, b.y - a.y];
        const t = Math.min(1, Math.max(0, ((from.x - a.x) * dx + (from.y - a.y) * dy) / (dx * dx + dy * dy || 1)));
        const next = Math.hypot(from.x - a.x - dx * t, from.y - a.y - dy * t);
        if (next < gap) [gap, segment, along] = [next, i, t];
      }
      if (!inside && gap >= BEAD * 2) return;

      const ends = [
        { i: segment, weight: 1 - along },
        { i: (segment + 1) % beads.length, weight: along },
      ];
      const blend = (points: Point[], axis: 'x' | 'y') => ends.reduce((sum, { i, weight }) => sum + points[i][axis] * weight, 0);
      const contact = { x: blend(beads, 'x'), y: blend(beads, 'y') };
      const depth = distance(bead, contact);
      if (depth === 0) return;
      const push = inside ? -(depth + BEAD * 2) / depth : (BEAD * 2 - depth) / depth;
      const move = { x: (bead.x - contact.x) * push, y: (bead.y - contact.y) * push };
      if (Math.hypot(move.x, move.y) > Math.hypot(deepest.x, deepest.y)) deepest = move;
      // Friction: each side takes on some of the other's speed.
      const slip = {
        x: (bead.x - shape.before[index].x - (contact.x - blend(before, 'x'))) * GRIP,
        y: (bead.y - shape.before[index].y - (contact.y - blend(before, 'y'))) * GRIP,
      };
      const share = asleep ? 1 : 0.5;
      bead.x += move.x * share;
      bead.y += move.y * share;
      shape.before[index].x += slip.x * share;
      shape.before[index].y += slip.y * share;
      if (!asleep) {
        for (const { i, weight } of ends) {
          beads[i].x -= move.x * 0.5 * weight;
          beads[i].y -= move.y * 0.5 * weight;
          before[i].x -= slip.x * 0.5 * weight;
          before[i].y -= slip.y * 0.5 * weight;
        }
      } else if (Math.hypot(move.x, move.y) > 1.5) {
        other.still = 0;
      }
    });
    // Single beads barely shift the whole shape, so it would sink. Move all of it as well.
    for (const bead of shape.beads) {
      bead.x += deepest.x * STIFFNESS;
      bead.y += deepest.y * STIFFNESS;
    }
  }

  /** Keeps a shape out of the boxes and inside the page. */
  #land(shape: Shape) {
    const near = this.boxes.filter(
      ({ left, right, top, bottom }) =>
        shape.x + shape.reach + BEAD > left &&
        shape.x - shape.reach - BEAD < right &&
        shape.y + shape.reach + BEAD > top &&
        shape.y - shape.reach - BEAD < bottom,
    );
    shape.beads.forEach((bead, i) => {
      const before = shape.before[i];
      const touchDown = () => {
        const speed = bead.y - before.y;
        if (speed > 3 && shape.sinceSplash > 30) {
          shape.sinceSplash = 0;
          this.onSplash?.({ ...bead }, shape.ink);
        }
        before.x += (bead.x - before.x) * GRIP;
      };
      for (const { left, right, top, bottom } of near) {
        const depth = {
          left: bead.x - left + BEAD,
          right: right + BEAD - bead.x,
          top: bead.y - top + BEAD,
          bottom: bottom + BEAD - bead.y,
        };
        const least = Math.min(depth.left, depth.right, depth.top, depth.bottom);
        if (least <= 0) continue;
        if (least === depth.top || before.y <= top - BEAD) {
          touchDown();
          bead.y -= depth.top;
        } else if (least === depth.bottom) bead.y += least;
        else bead.x += least === depth.left ? -least : least;
      }
      if (bead.y > this.floor - BEAD) {
        touchDown();
        bead.y = this.floor - BEAD;
      }
      bead.x = Math.min(this.width - BEAD, Math.max(BEAD, bead.x));
    });
  }

  /** Finds the position and angle that best match the beads, then puts every bead back in its place. */
  #fit(shape: Shape) {
    const centre = centreOf(shape.beads);
    let sin = 0;
    let cos = 0;
    shape.home.forEach((home, i) => {
      const x = shape.beads[i].x - centre.x;
      const y = shape.beads[i].y - centre.y;
      cos += home.x * x + home.y * y;
      sin += home.x * y - home.y * x;
    });
    Object.assign(shape, centre, { angle: Math.atan2(sin, cos) });
    const [c, s] = [Math.cos(shape.angle), Math.sin(shape.angle)];
    shape.home.forEach((home, i) => {
      shape.beads[i].x = centre.x + home.x * c - home.y * s;
      shape.beads[i].y = centre.y + home.x * s + home.y * c;
    });
  }
}
