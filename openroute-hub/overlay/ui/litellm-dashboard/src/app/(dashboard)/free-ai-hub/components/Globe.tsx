import { useEffect, useRef, useState } from "react";
import { GLOBE_POINTS } from "./globePoints";

export function Globe({ playing, tick }: { playing: boolean; tick: number }) {
  const surface = useRef<SVGSVGElement>(null);
  const [rotation, setRotation] = useState(-30);
  const [view, setView] = useState({ scale: 1, x: 0, y: 0 });
  const drag = useRef<number | null>(null);
  useEffect(() => {
    const el = surface.current;
    if (!el) return;
    const wheel = (event: WheelEvent) => {
      event.preventDefault();
      const rect = el.getBoundingClientRect();
      const px = ((event.clientX - rect.left) * 340) / rect.width;
      const py = ((event.clientY - rect.top) * 290) / rect.height;
      const dy = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 100 : 1);
      setView((old) => {
        const scale = Math.min(2.5, Math.max(0.8, old.scale * Math.exp(-dy * 0.0015)));
        const k = scale / old.scale;
        return { scale, x: px - (px - old.x) * k, y: py - (py - old.y) * k };
      });
    };
    el.addEventListener("wheel", wheel, { passive: false });
    return () => el.removeEventListener("wheel", wheel);
  }, []);
  const angle = (rotation + (playing ? tick * 0.4 : 0)) * (Math.PI / 180);
  return (
    <div className="fah-globe">
      <svg
        ref={surface}
        viewBox="0 0 340 290"
        aria-label="Interactive global compute globe"
        role="img"
        onPointerDown={(e) => {
          drag.current = e.clientX;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (drag.current !== null) {
            const last = drag.current;
            setRotation((r) => r + (e.clientX - last) * 0.5);
            drag.current = e.clientX;
          }
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
        onPointerCancel={() => {
          drag.current = null;
        }}
      >
        <defs>
          <pattern id="fah-dot-grid" width="4" height="4" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r=".55" fill="currentColor" opacity=".15" />
          </pattern>
        </defs>
        <rect width="340" height="290" fill="url(#fah-dot-grid)" />
        <g transform={`translate(${view.x} ${view.y}) scale(${view.scale})`}>
          <circle cx="170" cy="145" r="126" fill="var(--fah-bg)" />
          {GLOBE_POINTS.map(([lon, lat], i) => {
            const longitude = (lon * Math.PI) / 180 + angle;
            const latitude = (lat * Math.PI) / 180;
            const z = Math.cos(latitude) * Math.cos(longitude);
            if (z < 0) return null;
            const x = 170 + 126 * Math.cos(latitude) * Math.sin(longitude);
            const y = 145 - 126 * Math.sin(latitude);
            return <circle key={i} cx={x} cy={y} r={0.7 + z * 0.2} fill="currentColor" opacity={0.35 + z * 0.6} />;
          })}
          <rect x="126" y="77" width="5" height="5" fill="currentColor" />
          <text x="135" y="86">USA</text>
          <text x="135" y="96" className="fah-globe-label">live</text>
          <rect x="215" y="192" width="4" height="4" fill="currentColor" />
          <text x="224" y="198">EU</text>
          <text x="224" y="208" className="fah-globe-label">hub</text>
        </g>
      </svg>
      <span className="fah-globe-hint">DRAG TO ROTATE · SCROLL TO ZOOM</span>
    </div>
  );
}

export function Orbit({ index, active }: { index: number; active: boolean }) {
  const size = [28, 37, 30, 64][index] ?? 30;
  return (
    <svg viewBox="0 0 170 240" className={active ? "fah-orbit active" : "fah-orbit"} aria-hidden="true">
      <g transform="translate(85 120)">
        <ellipse rx={size} ry={size * 0.36} transform={`rotate(${-55 + index * 22})`} fill="none" stroke="currentColor" strokeWidth=".7" />
        <ellipse
          rx={size}
          ry={size * 0.43}
          transform={`rotate(${48 + index * 17})`}
          fill="none"
          stroke="currentColor"
          strokeWidth=".7"
          strokeDasharray="2 3"
          opacity=".7"
        />
        <rect x={size * 0.42 - 2.5} y={-size * 0.65 - 2.5} width="5" height="5" fill="currentColor" />
        <rect x={-size * 0.47 - 2.5} y={size * 0.64 - 2.5} width="5" height="5" fill="currentColor" />
      </g>
    </svg>
  );
}
