import { useDraggable } from "@dnd-kit/core";
import type { ReactNode } from "react";
import { useLayout } from "./LayoutContext";
import "./layout.css";

interface Props {
  id: string;
  children: ReactNode;
  className?: string;
}

export default function Movable({ id, children, className }: Props) {
  const { editing, positions } = useLayout();
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id, disabled: !editing });

  const saved = positions[id];
  const x = (saved?.x ?? 0) + (transform?.x ?? 0);
  const y = (saved?.y ?? 0) + (transform?.y ?? 0);
  const moved = x !== 0 || y !== 0;

  const classes = [
    "movable",
    className,
    editing && "movable--editing",
    moved && "movable--moved",
    isDragging && "movable--dragging",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div
      ref={setNodeRef}
      className={classes}
      style={moved ? { transform: `translate3d(${x}px, ${y}px, 0)` } : undefined}
      {...(editing ? { ...attributes, ...listeners } : {})}
    >
      {children}
    </div>
  );
}
