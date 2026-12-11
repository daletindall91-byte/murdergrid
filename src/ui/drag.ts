import { create } from 'zustand';
import { useGame } from '../state/game';
import { audio } from '../audio/audio';

/**
 * Drag & drop of character tokens, shared by the board, the cast strip and
 * the case-file cards. Works with mouse, pen and touch via pointer events.
 */
interface DragState {
  person: number | null;
  x: number;
  y: number;
  over: number | null;
  fromBoard: boolean;
}

export const useDrag = create<DragState>(() => ({ person: null, x: 0, y: 0, over: null, fromBoard: false }));

export const boardApi: { cellAt: (x: number, y: number) => number | null; overBoard: (x: number, y: number) => boolean } = {
  cellAt: () => null,
  overBoard: () => false,
};

const THRESHOLD = 7;

/**
 * Start tracking a pointer that may become a drag. `onTap` runs if the
 * pointer is released without moving.
 */
export function trackDrag(person: number, e: { clientX: number; clientY: number; pointerId: number; pointerType: string }, fromBoard: boolean, onTap?: () => void): () => void {
  const sx = e.clientX,
    sy = e.clientY;
  let dragging = false;
  const g = useGame.getState();
  if (g.status !== 'playing') {
    onTap?.();
    return () => {};
  }
  const move = (ev: PointerEvent) => {
    if (ev.pointerId !== e.pointerId) return;
    const dx = ev.clientX - sx,
      dy = ev.clientY - sy;
    if (!dragging && dx * dx + dy * dy > THRESHOLD * THRESHOLD) {
      dragging = true;
      audio.play('pick');
      useGame.getState().select(person);
    }
    if (dragging) {
      ev.preventDefault();
      useDrag.setState({ person, x: ev.clientX, y: ev.clientY, over: boardApi.cellAt(ev.clientX, ev.clientY), fromBoard });
    }
  };
  const up = (ev: PointerEvent) => {
    if (ev.pointerId !== e.pointerId) return;
    cleanup();
    if (!dragging) {
      onTap?.();
      return;
    }
    const cell = boardApi.cellAt(ev.clientX, ev.clientY);
    useDrag.setState({ person: null, over: null });
    const game = useGame.getState();
    if (cell !== null) {
      if (game.place(person, cell)) {
        audio.play('place');
        useGame.getState().select(null);
      } else audio.play('error');
    } else if (fromBoard && !boardApi.overBoard(ev.clientX, ev.clientY)) {
      game.unplace(person);
      audio.play('undo');
    }
  };
  const cancel = (ev: PointerEvent) => {
    if (ev.pointerId !== e.pointerId) return;
    cleanup();
    useDrag.setState({ person: null, over: null });
  };
  const cleanup = () => {
    window.removeEventListener('pointermove', move);
    window.removeEventListener('pointerup', up);
    window.removeEventListener('pointercancel', cancel);
  };
  window.addEventListener('pointermove', move, { passive: false });
  window.addEventListener('pointerup', up);
  window.addEventListener('pointercancel', cancel);
  return () => {
    cleanup();
    if (dragging) useDrag.setState({ person: null, over: null });
  };
}
