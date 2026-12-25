import { doodle } from './doodles';
import { Life } from './life';
import { World, type Box, type Point, type Shape } from './shapes';

const CELL = 14;
const GENERATION_MS = 110;
const PHYSICS_MS = 1000 / 120;
/** The canvases reach this far past the screen, so a fast scroll never shows their edge. */
const MARGIN = 160;
/** A gap at the screen edge narrower than this counts as closed, or shapes would wedge there and cover the text. */
const NARROW = 100;
const CONTROLS = 'a, button, input, textarea, label, summary, [role="log"]';

/**
 * The living background. Cells grow behind the page and drawings fall in front of it. Both treat the page's own text,
 * buttons and pictures as solid. Everything is in page coordinates.
 */
export function mountPlayground(root: HTMLElement) {
  const [cellCanvas, shapeCanvas] = root.querySelectorAll('canvas');
  const cells = cellCanvas.getContext('2d')!;
  const pen = shapeCanvas.getContext('2d')!;
  const panel = root.querySelector<HTMLElement>('[data-controls]')!;
  const pauseButton = panel.querySelector<HTMLButtonElement>('[data-action="pause"]')!;
  const readInks = () => getComputedStyle(document.documentElement).getPropertyValue('--inks').trim().split(/\s+/);
  let inks = readInks();

  const world = new World();
  let life = new Life(0, 0);
  let paused = false;
  let nextInk = 0;
  let nextDoodle = 0;
  let stroke: Point[] | undefined;
  let press: { at: Point; time: number } | undefined;
  let trail: Point | undefined;
  /** Drawings the page makes by itself, to show what this is. */
  let demos: { line: Point[]; starts: number }[] = [];

  const onPage = ({ clientX, clientY }: PointerEvent) => ({ x: clientX, y: clientY + scrollY });
  const takeInk = () => nextInk++ % inks.length;

  // ---- The page as something solid

  function solidBoxes() {
    const boxes: Box[] = [];
    const edge = document.documentElement.clientWidth;
    const add = ({ left, right, top, bottom, width, height }: DOMRect, trimTop = 0, trimBottom = 0) => {
      if (width <= 4 || height <= 4) return;
      boxes.push({
        left: left < NARROW ? 0 : left,
        right: edge - right < NARROW ? edge : right,
        top: top + scrollY + trimTop,
        bottom: bottom + scrollY - trimBottom,
      });
    };
    const main = document.querySelector('main')!;
    main.querySelectorAll('.btn, #terminal, img, input, textarea, form button').forEach((element) => add(element.getBoundingClientRect()));
    const texts = document.createTreeWalker(main, NodeFilter.SHOW_TEXT);
    while (texts.nextNode()) {
      const parent = texts.currentNode.parentElement!;
      if (!texts.currentNode.textContent!.trim() || parent.closest('.btn, #terminal, .sr-only, form button, script, style, noscript')) continue;
      const range = document.createRange();
      range.selectNodeContents(texts.currentNode);
      // Trim the empty space above and below the letters, so shapes stand on the letters themselves.
      const size = parseFloat(getComputedStyle(parent).fontSize);
      for (const line of range.getClientRects()) add(line, size * 0.28, size * 0.22);
    }
    return boxes;
  }

  function measure() {
    const page = document.body.offsetHeight;
    world.boxes = solidBoxes();
    world.width = document.documentElement.clientWidth;
    // More than this on a phone and they pile up over the text.
    world.most = Math.min(30, Math.floor(world.width / 60));
    world.floor = document.querySelector('footer')!.getBoundingClientRect().top + scrollY;
    world.wake();

    const columns = Math.ceil(world.width / CELL);
    const rows = Math.ceil(page / CELL);
    if (columns !== life.columns || rows !== life.rows) {
      life = new Life(columns, rows);
      for (let i = 0; i < columns * rows * 0.13; i++) life.birth(Math.floor(Math.random() * columns), Math.floor(Math.random() * rows));
    }
    life.blocked.fill(0);
    for (const { left, right, top, bottom } of world.boxes) {
      for (let row = Math.floor((top - 8) / CELL); row <= Math.min(rows - 1, Math.floor((bottom + 8) / CELL)); row++) {
        const start = row * columns;
        life.blocked.fill(1, start + Math.max(0, Math.floor((left - 8) / CELL)), start + Math.min(columns, Math.floor((right + 8) / CELL) + 1));
      }
    }

    const height = Math.min(innerHeight + MARGIN * 2, page);
    const ratio = Math.min(devicePixelRatio, 2);
    for (const [canvas, scale] of [[cellCanvas, 1], [shapeCanvas, ratio]] as const) {
      canvas.style.width = `${world.width}px`;
      canvas.style.height = `${height}px`;
      canvas.width = world.width * scale;
      canvas.height = height * scale;
    }
  }

  /** Moves a canvas over the part of the page that is on screen and returns its top. */
  function follow(canvas: HTMLCanvasElement) {
    const height = parseFloat(canvas.style.height);
    const top = Math.round(Math.max(0, Math.min(scrollY - MARGIN, document.body.offsetHeight - height)));
    canvas.style.transform = `translateY(${top}px)`;
    return top;
  }

  // ---- Cells

  function burst({ x, y }: Point, ink: number, count: number, radius: number) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const away = Math.random() * radius;
      life.birth(Math.floor((x + Math.cos(angle) * away) / CELL), Math.floor((y + Math.sin(angle) * away) / CELL), ink);
    }
  }

  function leaveTrail(to: Point) {
    const from = trail ?? to;
    const steps = Math.max(1, Math.ceil(Math.hypot(to.x - from.x, to.y - from.y) / CELL));
    for (let i = 0; i <= steps; i++) {
      burst({ x: from.x + ((to.x - from.x) * i) / steps, y: from.y + ((to.y - from.y) * i) / steps }, 0, 2, CELL * 1.2);
    }
    trail = to;
  }

  function nextGeneration() {
    const first = Math.floor((scrollY - MARGIN) / CELL);
    const last = Math.ceil((scrollY + innerHeight + MARGIN) / CELL);
    const population = life.step(first, last);
    // Left alone, the pattern settles down. A new spark now and then keeps it going.
    if (population < life.columns * (last - first) * 0.035 && Math.random() < 0.3) {
      burst({ x: Math.random() * world.width, y: scrollY + Math.random() * innerHeight }, 0, 14, CELL * 3);
    }
  }

  function drawCells() {
    const top = follow(cellCanvas);
    cells.clearRect(0, 0, cellCanvas.width, cellCanvas.height);
    const first = Math.floor(top / CELL);
    const last = Math.min(life.rows, Math.ceil((top + cellCanvas.height) / CELL));
    for (let cell = first * life.columns; cell < last * life.columns; cell++) {
      const glow = life.alive[cell] ? Math.min(1, life.glow[cell] + 0.25) : life.glow[cell] * 0.88;
      life.glow[cell] = glow;
      if (glow < 0.04) continue;
      cells.fillStyle = inks[life.ink[cell]];
      cells.globalAlpha = glow * (life.alive[cell] ? 0.24 : 0.12);
      cells.fillRect((cell % life.columns) * CELL + 1, Math.floor(cell / life.columns) * CELL + 1 - top, CELL - 2, CELL - 2);
    }
  }

  // ---- Drawings

  function trace(line: Point[]) {
    pen.beginPath();
    pen.moveTo(line[0].x, line[0].y);
    for (let i = 1; i < line.length - 1; i++) {
      pen.quadraticCurveTo(line[i].x, line[i].y, (line[i].x + line[i + 1].x) / 2, (line[i].y + line[i + 1].y) / 2);
    }
    pen.lineTo(line.at(-1)!.x, line.at(-1)!.y);
  }

  function drawShape({ x, y, angle, ink, closed, outline, reach }: Shape) {
    pen.save();
    pen.translate(x, y);
    pen.rotate(angle);
    pen.strokeStyle = inks[ink];
    if (closed) {
      // Shaded by hand, like the shapes in WhiteBoard.
      pen.save();
      trace(outline);
      pen.clip();
      pen.globalAlpha = 0.4;
      pen.lineWidth = 2;
      pen.beginPath();
      for (let across = -reach * 2; across < reach * 2; across += 9) {
        pen.moveTo(across, -reach);
        pen.lineTo(across + reach, reach);
      }
      pen.stroke();
      pen.restore();
    }
    trace(outline);
    pen.stroke();
    pen.restore();
  }

  function drawShapes(now: number) {
    const scale = shapeCanvas.width / world.width;
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.clearRect(0, 0, shapeCanvas.width, shapeCanvas.height);
    pen.setTransform(scale, 0, 0, scale, 0, -follow(shapeCanvas) * scale);
    pen.lineWidth = 5;
    pen.lineCap = pen.lineJoin = 'round';
    world.shapes.forEach(drawShape);

    pen.strokeStyle = inks[nextInk % inks.length];
    if (stroke && stroke.length > 1) {
      trace(stroke);
      pen.stroke();
    }
    demos = demos.filter(({ line, starts }) => {
      const progress = (now - starts) / 550;
      if (progress >= 1) {
        world.add(line, takeInk());
        return false;
      }
      if (progress > 0.05) {
        trace(line.slice(0, Math.ceil(progress * line.length)));
        pen.stroke();
      }
      return true;
    });
  }

  function dropDoodle(at: Point) {
    world.add(doodle(nextDoodle++, at), takeInk());
  }

  function introduce() {
    const title = document.querySelector('h1')!.getBoundingClientRect();
    if (scrollY > innerHeight / 2) return;
    const y = Math.max(130, title.top + scrollY - 200);
    const places = world.width > 900 ? [0.13, 0.3, 0.42, 0.7, 0.84] : [0.2, 0.52, 0.8];
    demos = places.map((place, i) => ({ line: doodle(nextDoodle++, { x: world.width * place, y }), starts: performance.now() + 300 + i * 600 }));
  }

  // ---- Hands

  const overText = ({ x, y }: Point) =>
    world.boxes.some(({ left, right, top, bottom }) => x > left - 4 && x < right + 4 && y > top - 6 && y < bottom + 6);
  const isEmpty = (target: EventTarget | null, at: Point) =>
    !(target as Element).closest?.(`${CONTROLS}, header, footer, #terminal, img`) && !overText(at);
  const setCursor = (cursor: string) => (document.documentElement.style.cursor = cursor);

  addEventListener('pointerdown', (event) => {
    if (paused || event.button !== 0) return;
    const at = onPage(event);
    // Links, buttons and fields always win over a shape lying on them.
    const shape = (event.target as Element).closest(`${CONTROLS}, header`) ? undefined : world.at(at);
    if (shape) {
      world.held = { shape, grip: { x: at.x - shape.x, y: at.y - shape.y }, target: at };
      world.wake();
      setCursor('grabbing');
    } else if (isEmpty(event.target, at)) {
      press = { at, time: event.timeStamp };
      // A finger has to be able to scroll, so only a mouse or a pen draws.
      if (event.pointerType !== 'touch') stroke = [at];
    }
  });

  addEventListener('pointermove', (event) => {
    if (paused) return;
    const at = onPage(event);
    if (world.held) world.held.target = at;
    if (stroke && Math.hypot(at.x - stroke.at(-1)!.x, at.y - stroke.at(-1)!.y) > 3) stroke.push(at);
    if (event.pointerType !== 'mouse') return;
    world.pointer = world.held || stroke ? undefined : at;
    const shape = world.at(at, 20);
    if (shape) shape.still = 0;
    leaveTrail(at);
    if (!world.held) setCursor(stroke || isEmpty(event.target, at) ? (shape && !stroke ? 'grab' : 'crosshair') : '');
  });

  addEventListener('pointerup', (event) => {
    const at = onPage(event);
    if (stroke && !world.add(stroke, nextInk % inks.length)) burst(at, nextInk % inks.length, 60, CELL * 6);
    if (stroke) nextInk++;
    else if (press && event.timeStamp - press.time < 500 && Math.hypot(at.x - press.at.x, at.y - press.at.y) < 10) dropDoodle(at);
    letGo();
  });

  function letGo() {
    if (world.held) world.wake();
    stroke = press = world.held = undefined;
    setCursor('');
  }
  addEventListener('pointercancel', letGo);
  document.documentElement.addEventListener('pointerleave', () => (world.pointer = trail = undefined));
  addEventListener('selectstart', (event) => {
    if (stroke || world.held) event.preventDefault();
  });
  // Without this, a finger that has grabbed a shape would scroll the page instead.
  addEventListener('touchstart', (event) => world.held && event.preventDefault(), { passive: false });

  world.onSplash = (at, ink) => burst({ x: at.x, y: at.y - CELL }, ink, 26, CELL * 4);

  panel.addEventListener('click', ({ target }) => {
    const action = (target as HTMLElement).dataset.action;
    if (action === 'drop') {
      if (paused) togglePause();
      dropDoodle({ x: world.width * (0.15 + Math.random() * 0.7), y: scrollY + 110 });
    }
    if (action === 'clear') {
      world.shapes = [];
      demos = [];
      dirty = true;
    }
    if (action === 'pause') togglePause();
  });

  function togglePause() {
    paused = !paused;
    pauseButton.textContent = paused ? 'Play' : 'Pause';
    letGo();
  }

  // ---- Time

  let previous = performance.now();
  let physicsTime = 0;
  let generationTime = 0;
  let lastScroll = -1;
  let evenFrame = false;
  let dirty = true;
  let recolour = false;

  function frame(now: number) {
    requestAnimationFrame(frame);
    const elapsed = Math.min(now - previous, 50);
    previous = now;
    const scrolled = scrollY !== lastScroll;
    lastScroll = scrollY;

    if (!paused) {
      if (!world.resting) {
        for (physicsTime += elapsed; physicsTime >= PHYSICS_MS; physicsTime -= PHYSICS_MS) world.step();
        dirty = true;
      }
      generationTime += elapsed;
      if (generationTime > GENERATION_MS) {
        generationTime = 0;
        nextGeneration();
      }
    }
    if (dirty || scrolled || stroke || demos.length) drawShapes(now);
    dirty = false;
    evenFrame = !evenFrame;
    if (scrolled || recolour || (!paused && evenFrame)) drawCells();
    recolour = false;
  }

  new ResizeObserver(() => {
    measure();
    dirty = true;
  }).observe(document.body);
  new MutationObserver(() => {
    inks = readInks();
    dirty = true;
    recolour = true;
  }).observe(document.documentElement, { attributeFilter: ['class'] });
  panel.classList.remove('invisible');
  measure();
  introduce();
  requestAnimationFrame(frame);
}
