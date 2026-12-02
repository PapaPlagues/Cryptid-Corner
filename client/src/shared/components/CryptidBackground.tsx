import type { CSSProperties } from "react";

// x/y in %, o = opacity, d = blink delay
const EYES = [
  { x: 23, y: 11, o: 0.4, d: "0s" },
  { x: 82, y: 9, o: 0.3, d: "2.5s" },
  { x: 17, y: 62, o: 0.3, d: "5s" },
  { x: 90, y: 50, o: 0.4, d: "1.2s" },
  { x: 28, y: 90, o: 0.25, d: "6.3s" },
  { x: 78, y: 85, o: 0.35, d: "3.8s" },
  { x: 6, y: 29, o: 0.3, d: "4.4s" },
];

export default function CryptidBackground() {
  return (
    <div className="cryptid-bg" aria-hidden="true">
      {EYES.map((e, i) => (
        <span
          key={i}
          className="cryptid-eyes"
          style={
            {
              left: `${e.x}%`,
              top: `${e.y}%`,
              "--o": e.o,
              "--d": e.d,
            } as CSSProperties
          }
        >
          <i />
          <i />
        </span>
      ))}
    </div>
  );
}
