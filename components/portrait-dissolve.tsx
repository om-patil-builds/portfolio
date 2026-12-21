"use client";

import { useEffect, useRef } from "react";

type Point = { x: number; y: number };
type Cell = { energy: number; opacity: number };

function samplePortrait(canvas: HTMLCanvasElement, photo: HTMLImageElement, bounds: DOMRect) {
  // One canvas pixel per mosaic tile. CSS scales the overlay over the untouched photo.
  const tileSize = Math.max(7, Math.round(bounds.width / 44));
  const columns = Math.ceil(bounds.width / tileSize);
  const rows = Math.ceil(bounds.height / tileSize);
  const context = canvas.getContext("2d");
  const sampler = document.createElement("canvas");
  sampler.width = columns;
  sampler.height = rows;
  const sample = sampler.getContext("2d");
  if (!context || !sample) return;

  const scale = Math.min(bounds.width / photo.naturalWidth, bounds.height / photo.naturalHeight);
  const width = photo.naturalWidth * scale / bounds.width * columns;
  const height = photo.naturalHeight * scale / bounds.height * rows;
  sample.imageSmoothingQuality = "high";
  sample.drawImage(photo, (columns - width) / 2, (rows - height) / 2, width, height);
  const image = sample.getImageData(0, 0, columns, rows);
  for (let alpha = 3; alpha < image.data.length; alpha += 4) image.data[alpha] = 0;
  canvas.width = columns;
  canvas.height = rows;
  return { context, image, cellWidth: bounds.width / columns, cellHeight: bounds.height / rows };
}

type Grid = NonNullable<ReturnType<typeof samplePortrait>>;

function brush(grid: Grid, cells: Map<number, Cell>, from: Point, to: Point) {
  const { cellWidth, cellHeight, image } = grid;
  const radius = Math.min(90, image.width * cellWidth * .21);
  const left = Math.max(0, Math.floor((Math.min(from.x, to.x) - radius) / cellWidth));
  const right = Math.min(image.width - 1, Math.floor((Math.max(from.x, to.x) + radius) / cellWidth));
  const top = Math.max(0, Math.floor((Math.min(from.y, to.y) - radius) / cellHeight));
  const bottom = Math.min(image.height - 1, Math.floor((Math.max(from.y, to.y) + radius) / cellHeight));
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const lengthSquared = dx * dx + dy * dy || 1;

  // Distance to the swept segment keeps a fast stroke continuous between pointer samples.
  for (let row = top; row <= bottom; row++) {
    for (let col = left; col <= right; col++) {
      const x = (col + .5) * cellWidth - from.x;
      const y = (row + .5) * cellHeight - from.y;
      const along = Math.max(0, Math.min(1, (x * dx + y * dy) / lengthSquared));
      const distance = Math.hypot(x - along * dx, y - along * dy);
      const grain = ((col * 41 ^ row * 59) & 15) / 15;
      const strength = Math.min(1, (1 - distance / radius) * 1.8 - grain * .32);
      if (strength <= .02) continue;
      const index = row * image.width + col;
      const cell = cells.get(index);
      if (cell) cell.energy = Math.max(cell.energy, strength);
      else cells.set(index, { energy: strength, opacity: 0 });
    }
  }
}

export function PortraitDissolve() {
  const overlay = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = overlay.current;
    const panel = canvas?.parentElement;
    const photo = panel?.querySelector("img");
    if (!canvas || !panel || !photo) return;

    const motion = matchMedia("(prefers-reduced-motion: no-preference) and (forced-colors: none)");
    const cells = new Map<number, Cell>();
    let grid: Grid | undefined;
    let previous: Point | undefined;
    let pointerId: number | undefined;
    let frame = 0;
    let lastFrame = 0;

    function draw(now: number) {
      if (!grid) return;
      const delta = lastFrame ? now - lastFrame : 16;
      lastFrame = now;
      for (const [index, cell] of cells) {
        const ease = cell.energy > cell.opacity ? 26 : 85;
        cell.opacity += (cell.energy - cell.opacity) * (1 - Math.exp(-delta / ease));
        cell.energy = Math.max(0, cell.energy - delta / 420);
        if (cell.energy === 0 && cell.opacity < .005) {
          cells.delete(index);
          cell.opacity = 0;
        }
        grid.image.data[index * 4 + 3] = Math.round(cell.opacity * 255);
      }
      grid.context.putImageData(grid.image, 0, 0);
      frame = cells.size ? requestAnimationFrame(draw) : 0;
      if (!frame) lastFrame = 0;
    }

    const move = (event: PointerEvent) => {
      if (!motion.matches || !event.isPrimary || !photo.complete || !photo.naturalWidth) return;
      const bounds = panel.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      grid ??= samplePortrait(canvas, photo, bounds);
      if (!grid) return;

      if (event.pointerId !== pointerId) previous = undefined;
      pointerId = event.pointerId;
      const point = { x: event.clientX - bounds.left, y: event.clientY - bounds.top };
      brush(grid, cells, previous ?? point, point);
      previous = point;
      if (!frame) frame = requestAnimationFrame(draw);
    };

    function release(event: PointerEvent) {
      if (event.pointerId !== pointerId) return;
      previous = undefined;
      pointerId = undefined;
      for (const cell of cells.values()) cell.energy = 0;
    }

    function reset() {
      cancelAnimationFrame(frame);
      frame = lastFrame = 0;
      previous = undefined;
      pointerId = undefined;
      cells.clear();
      grid?.context.clearRect(0, 0, grid.image.width, grid.image.height);
      grid = undefined;
    }

    const events = new AbortController();
    const options = { signal: events.signal, passive: true };
    const resize = new ResizeObserver(reset);
    resize.observe(panel);
    panel.addEventListener("pointerdown", move, options);
    panel.addEventListener("pointermove", move, options);
    for (const type of ["pointerup", "pointerleave", "pointercancel"] as const) {
      panel.addEventListener(type, release, options);
    }
    photo.addEventListener("load", reset, options);
    window.addEventListener("blur", reset, options);
    document.addEventListener("visibilitychange", reset, options);
    motion.addEventListener("change", reset, options);
    return () => {
      events.abort();
      resize.disconnect();
      reset();
    };
  }, []);

  return <canvas ref={overlay} className="portrait-dissolve" aria-hidden="true" width={1} height={1} />;
}
