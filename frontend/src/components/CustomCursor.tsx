import { useEffect, useRef } from "react";

const SRC = "/feather.png";
const WIDTH = 64;
const HEIGHT = 120;
const TIP_X = 0.39;
const TIP_Y = 0.65;
const ROTATE = 20;
const SHOW_HOTSPOT = false;
const HIDE_SYSTEM_CURSOR = false;

export default function CustomCursor() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const onMove = (e: MouseEvent) => {
      el.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0)`;
      el.style.opacity = "1";
    };
    const onLeave = () => {
      el.style.opacity = "0";
    };

    window.addEventListener("mousemove", onMove);
    document.documentElement.addEventListener("mouseleave", onLeave);

    let styleTag: HTMLStyleElement | null = null;
    if (HIDE_SYSTEM_CURSOR) {
      styleTag = document.createElement("style");
      styleTag.textContent = "html, html * { cursor: none !important; }";
      document.head.appendChild(styleTag);
    }

    return () => {
      window.removeEventListener("mousemove", onMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      styleTag?.remove();
    };
  }, []);

  return (
    <div
      ref={ref}
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: 0,
        height: 0,
        opacity: 0,
        pointerEvents: "none",
        zIndex: 99999,
        mixBlendMode: "multiply",
        willChange: "transform",
      }}
    >
      <img
        src={SRC}
        alt=""
        onError={() => console.warn(`Не найден файл ${SRC}. Он должен лежать в папке public`)}
        style={{
          position: "absolute",
          left: -WIDTH * TIP_X,
          top: -HEIGHT * TIP_Y,
          width: WIDTH,
          height: HEIGHT,
          maxWidth: "none",
          objectFit: "contain",
          transformOrigin: `${WIDTH * TIP_X}px ${HEIGHT * TIP_Y}px`,
          transform: `rotate(${ROTATE}deg)`,
          filter: "drop-shadow(2px 3px 2px rgba(0, 0, 0, 0.25))",
        }}
      />
      {SHOW_HOTSPOT && (
        <span
          style={{
            position: "absolute",
            left: -3,
            top: -3,
            width: 6,
            height: 6,
            borderRadius: "50%",
            background: "red",
          }}
        />
      )}
    </div>
  );
}