/**
 * Conway's Game of Life with colours: a new cell takes the colour of one of its parents.
 * Blocked cells never live, so the pattern grows around the text.
 */
export class Life {
  alive: Uint8Array;
  ink: Uint8Array;
  blocked: Uint8Array;
  /** 1 for a living cell, fading to 0 after it dies. Only used for drawing. */
  glow: Float32Array;
  #next: Uint8Array;

  constructor(
    readonly columns: number,
    readonly rows: number,
  ) {
    const size = columns * rows;
    this.alive = new Uint8Array(size);
    this.#next = new Uint8Array(size);
    this.ink = new Uint8Array(size);
    this.blocked = new Uint8Array(size);
    this.glow = new Float32Array(size);
  }

  birth(column: number, row: number, ink = 0) {
    if (column < 0 || row < 0 || column >= this.columns || row >= this.rows) return;
    const cell = row * this.columns + column;
    if (this.blocked[cell]) return;
    this.alive[cell] = 1;
    this.ink[cell] = ink;
  }

  /** Moves the given rows on by one generation and returns how many cells live there. */
  step(from = 0, to = this.rows) {
    const { columns, rows, alive, ink, blocked } = this;
    const next = this.#next;
    next.set(alive);
    let population = 0;
    for (let row = Math.max(0, from); row < Math.min(rows, to); row++) {
      for (let column = 0; column < columns; column++) {
        const cell = row * columns + column;
        let neighbours = 0;
        let parent = cell;
        for (let y = Math.max(0, row - 1); y <= Math.min(rows - 1, row + 1); y++) {
          for (let x = Math.max(0, column - 1); x <= Math.min(columns - 1, column + 1); x++) {
            const other = y * columns + x;
            if (other === cell || !alive[other]) continue;
            neighbours++;
            parent = other;
          }
        }
        const lives = !blocked[cell] && (neighbours === 3 || (neighbours === 2 && alive[cell] === 1));
        if (lives && !alive[cell]) ink[cell] = ink[parent];
        next[cell] = lives ? 1 : 0;
        population += next[cell];
      }
    }
    this.#next = alive;
    this.alive = next;
    return population;
  }
}
