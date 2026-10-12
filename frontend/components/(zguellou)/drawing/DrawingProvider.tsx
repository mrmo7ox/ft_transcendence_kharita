'use client';

import { useEffect } from 'react';

type Stroke = Array<{ x: number; y: number }>;

export function DrawingLayer() {
  useEffect(() => {
    const canvases = new Map<HTMLElement, HTMLCanvasElement>();
    const cleanups = new Map<HTMLElement, () => void>();
    const undoFns = new Map<HTMLElement, () => boolean>();
    let lastTouched: HTMLElement | null = null;

    const initCanvas = (section: HTMLElement, canvas: HTMLCanvasElement) => {
      const ctx = canvas.getContext('2d');
      if (!ctx)
        return;

      const dpr = window.devicePixelRatio || 1;
      const strokeColor = 'rgba(72, 72, 72, 0.85)';

      const strokes: Stroke[] = [];
      let current: Stroke | null = null;

      const redrawAll = () => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (const stroke of strokes) {
          if (stroke.length < 2) continue;
          ctx.beginPath();
          ctx.moveTo(stroke[0].x, stroke[0].y);
          for (let i = 1; i < stroke.length; i++)
            ctx.lineTo(stroke[i].x, stroke[i].y);
          ctx.stroke();
        }
      };

      const resize = () => {
        const rect = section.getBoundingClientRect();
        canvas.width = Math.max(1, Math.round(rect.width * dpr));
        canvas.height = Math.max(1, Math.round(rect.height * dpr));
        canvas.style.width = `${rect.width}px`;
        canvas.style.height = `${rect.height}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 2;
        ctx.strokeStyle = strokeColor;
        redrawAll();
      };

      resize();

      let drawing = false;
      let lastX = 0;
      let lastY = 0;

      const posFrom = (e: PointerEvent) => {
        const rect = canvas.getBoundingClientRect();
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
      };

      const isInteractive = (el: Element | null) =>
        !!(
          el &&
          el.closest(
            'button, a, input, textarea, select, [contenteditable], [role="button"], [role="link"]'
          )
        );

      const hasDirectText = (el: Element) => {
        for (const node of Array.from(el.childNodes)) {
          if (
            node.nodeType === Node.TEXT_NODE &&
            node.textContent &&
            node.textContent.trim().length > 0
          ) {
            return true;
          }
        }
        return false;
      };

      const isOverText = (el: Element | null) => {
        let node: Element | null = el;
        while (node && node !== section) {
          if (hasDirectText(node)) return true;
          node = node.parentElement;
        }
        return false;
      };

const onDown = (e: PointerEvent) => {
  if (e.button !== 0)
    return;
  if (e.pointerType === 'touch')
    return;
  if (isInteractive(e.target as Element))
    return;
  if (isOverText(e.target as Element))
    return;

  drawing = true;
  const p = posFrom(e);
  lastX = p.x;
  lastY = p.y;
  current = [{ x: p.x, y: p.y }];
  lastTouched = section;

  window.getSelection()?.removeAllRanges();   // <-- add this
  e.preventDefault();

  window.addEventListener('pointermove', onMove);
  window.addEventListener('pointerup', onUp);
  window.addEventListener('pointercancel', onUp);
};

      const onMove = (e: PointerEvent) => {
        if (!drawing || !current)
          return;
        const p = posFrom(e);
        ctx.beginPath();
        ctx.moveTo(lastX, lastY);
        ctx.lineTo(p.x, p.y);
        ctx.stroke();
        current.push({ x: p.x, y: p.y });
        lastX = p.x;
        lastY = p.y;
      };

      const onUp = () => {
        if (drawing && current && current.length > 1) {
          strokes.push(current);
          // Cap history: 500 strokes is plenty; drop oldest beyond that.
          if (strokes.length > 500) strokes.shift();
        }
        drawing = false;
        current = null;
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
      };

      const undo = (): boolean => {
        if (strokes.length === 0)
          return false;
        strokes.pop();
        redrawAll();
        return true;
      };

      undoFns.set(section, undo);

      section.addEventListener('pointerdown', onDown);

      const ro = new ResizeObserver(resize);
      ro.observe(section);

      return () => {
        ro.disconnect();
        section.removeEventListener('pointerdown', onDown);
        window.removeEventListener('pointermove', onMove);
        window.removeEventListener('pointerup', onUp);
        window.removeEventListener('pointercancel', onUp);
        undoFns.delete(section);
      };
    };

    const attach = () => {
      document
        .querySelectorAll<HTMLElement>('.squared-bg, .dotted-bg')
        .forEach((section) => {
          if (canvases.has(section)) return;

          const computed = getComputedStyle(section);
          if (computed.position === 'static')
            section.style.position = 'relative';
          if (computed.zIndex === 'auto')
            section.style.zIndex = '0';

          const canvas = document.createElement('canvas');
          canvas.dataset.doodle = '1';
          Object.assign(canvas.style, {
            position: 'absolute',
            inset: '0',
            zIndex: '-1',
            pointerEvents: 'none',
          });
          section.insertBefore(canvas, section.firstChild);

          canvases.set(section, canvas);
          const cleanup = initCanvas(section, canvas);
          if (cleanup) cleanups.set(section, cleanup);
        });

      Array.from(canvases.entries()).forEach(([section, canvas]) => {
        if (!document.contains(section)) {
          cleanups.get(section)?.();
          cleanups.delete(section);
          canvas.remove();
          canvases.delete(section);
        }
      });
    };

    attach();

    const mo = new MutationObserver(attach);
    mo.observe(document.body, { childList: true, subtree: true });

    // Ctrl/Cmd + Z to undo the last stroke on the last-touched canvas.
    const onKeyDown = (e: KeyboardEvent) => {
      const isUndo =
        (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey &&
        e.key.toLowerCase() === 'z';
      if (!isUndo) return;

      // Let the browser handle text undo when focus is in a form field.
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (!lastTouched) return;
      const undo = undoFns.get(lastTouched);
      if (undo && undo()) e.preventDefault();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      mo.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      cleanups.forEach((fn) => fn());
      cleanups.clear();
      canvases.forEach((c) => c.remove());
      canvases.clear();
      undoFns.clear();
    };
  }, []);

  return null;
}