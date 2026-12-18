"use client";

import { useEffect, useRef } from "react";
import { sheetSizeAfterDrag, type SheetSize } from "@/lib/mobile-sheet";

// Non-modal complementary panel: map remains usable, no focus trap or backdrop.
export default function SheetControls({ title, size, setSize, onClose, contentId }: {
  title: string; size: SheetSize; setSize: (size: SheetSize) => void;
  onClose: () => void; contentId: string;
}) {
  const heading = useRef<HTMLHeadingElement>(null);
  const start = useRef<{ id: number; y: number } | null>(null);
  const close = useRef(onClose);
  useEffect(() => { close.current = onClose; }, [onClose]);
  useEffect(() => {
    if (!window.matchMedia("(max-width: 1023px)").matches) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    heading.current?.focus({ preventScroll: true });
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") close.current(); };
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("keydown", escape);
      if (previous?.isConnected) previous.focus({ preventScroll: true });
      else document.querySelector<HTMLInputElement>(".mv-search input")?.focus({ preventScroll: true });
    };
  }, []);

  return <div className="mv-sheet-controls">
    <div className="mv-sheet-handle" aria-hidden="true"
      onPointerDown={(event) => {
        if (!event.isPrimary || event.button !== 0) return;
        start.current = { id: event.pointerId, y: event.clientY };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerUp={(event) => {
        if (start.current?.id === event.pointerId) setSize(sheetSizeAfterDrag(size, event.clientY - start.current.y));
        start.current = null;
      }}
      onPointerCancel={() => { start.current = null; }}
      onLostPointerCapture={() => { start.current = null; }}
    ><span /></div>
    <div className="mv-sheet-toolbar">
      <h2 ref={heading} tabIndex={-1}>{title}</h2>
      <button aria-controls={contentId} aria-expanded={size !== "collapsed"}
        aria-label={size === "expanded" ? "Reducir panel" : "Ampliar panel"}
        onClick={() => setSize(size === "collapsed" ? "partial" : size === "partial" ? "expanded" : "partial")}>
        {size === "expanded" ? "Reducir" : "Ampliar"}
      </button>
      {size !== "collapsed" && <button aria-controls={contentId} aria-label="Plegar panel" onClick={() => setSize("collapsed")}>Plegar</button>}
      <button aria-label="Cerrar panel y volver al mapa" onClick={onClose}>Cerrar ✕</button>
    </div>
  </div>;
}
