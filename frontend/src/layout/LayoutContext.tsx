import { DndContext, KeyboardSensor, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import type { Announcements, DragEndEvent } from "@dnd-kit/core";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { useLocation } from "react-router-dom";
import { currentUserKey, getLayout, saveLayout } from "../api/layoutApi";
import type { Layout } from "../api/layoutApi";

interface LayoutState {
  editing: boolean;
  positions: Layout;
  toggleEditing: () => void;
  resetPage: (prefix: string) => void;
}

const LayoutContext = createContext<LayoutState | null>(null);

export function useLayout(): LayoutState {
  const ctx = useContext(LayoutContext);
  if (!ctx) throw new Error("LayoutProvider отсутствует");
  return ctx;
}

const announcements: Announcements = {
  onDragStart: () => "Элемент поднят",
  onDragOver: () => undefined,
  onDragEnd: () => "Элемент перемещён",
  onDragCancel: () => "Перемещение отменено",
};

const screenReaderInstructions = {
  draggable:
    "Чтобы взять элемент, нажмите пробел. Стрелки двигают элемент, пробел опускает его на новое место, Escape отменяет.",
};

export function LayoutProvider({ children }: { children: ReactNode }) {
  const { pathname } = useLocation();
  const userKey = currentUserKey();
  const [positions, setPositions] = useState<Layout>({});
  const [editing, setEditing] = useState(false);
  const dirty = useRef(false);
  const canSave = useRef(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor)
  );

  useEffect(() => {
    let cancelled = false;
    dirty.current = false;
    canSave.current = false;
    setPositions({});
    getLayout(userKey)
      .then((layout) => {
        if (cancelled) return;
        setPositions(layout);
        canSave.current = true;
      })
      .catch(() => undefined);
    return () => {
      cancelled = true;
    };
  }, [userKey]);

  useEffect(() => {
    if (!dirty.current || !canSave.current) return;
    const timer = window.setTimeout(() => {
      dirty.current = false;
      saveLayout(userKey, positions).catch(() => undefined);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [positions, userKey]);

  useEffect(() => {
    setEditing(false);
  }, [pathname]);

  const handleDragEnd = useCallback((event: DragEndEvent) => {
    const { active, delta } = event;
    const rect = active.rect.current.translated;
    let dx = delta.x;
    let dy = delta.y;

    if (rect) {
      const maxX = document.documentElement.clientWidth;
      const maxY = document.documentElement.scrollHeight;
      const top = rect.top + window.scrollY;
      const bottom = rect.bottom + window.scrollY;
      if (rect.right > maxX) dx -= rect.right - maxX;
      if (rect.left < 0) dx -= rect.left;
      if (bottom > maxY) dy -= bottom - maxY;
      if (top < 0) dy -= top;
    }

    const id = String(active.id);
    dirty.current = true;
    setPositions((prev) => {
      const current = prev[id] ?? { x: 0, y: 0 };
      return { ...prev, [id]: { x: Math.round(current.x + dx), y: Math.round(current.y + dy) } };
    });
  }, []);

  const toggleEditing = useCallback(() => setEditing((value) => !value), []);

  const resetPage = useCallback((prefix: string) => {
    dirty.current = true;
    setPositions((prev) => Object.fromEntries(Object.entries(prev).filter(([id]) => !id.startsWith(prefix))));
  }, []);

  const value = useMemo(
    () => ({ editing, positions, toggleEditing, resetPage }),
    [editing, positions, toggleEditing, resetPage]
  );

  return (
    <LayoutContext.Provider value={value}>
      <DndContext
        sensors={sensors}
        onDragEnd={handleDragEnd}
        accessibility={{ announcements, screenReaderInstructions }}
      >
        {children}
      </DndContext>
    </LayoutContext.Provider>
  );
}
