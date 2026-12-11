import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { audio } from '../audio/audio';
import { useGame } from '../state/game';
import { Board, CELL, MARGIN, tokenFor } from './Board';
import { boardApi, trackDrag, useDrag } from './drag';
import { Icon } from './icons';
import type { Settings } from '../state/progress';
import type { Puzzle } from '../engine/types';
import { useCoach } from './coachStore';

function evidenceStyle(p: Puzzle, who: number): 'area' | 'object' {
  const atoms = p.cards[who]?.atoms ?? [];
  return atoms.some((a) => a.t === 'on' || a.t === 'onlyOn' || a.t === 'beside' || a.t === 'notBeside' || a.t === 'window') ? 'object' : 'area';
}

interface View {
  z: number;
  x: number;
  y: number;
}

/** Zoom and pan survive switching between the evidence and the board. */
const viewMemory = new Map<string, View>();
/** On-screen square size below which a tap needs a second tap to confirm. */
export const CONFIRM_BELOW_PX = 30;

/**
 * Interactive crime-scene board: tap to place, drag & drop, long-press or
 * right-click to cross out, pinch / wheel to zoom, drag to pan when zoomed,
 * full keyboard control.
 */
export function BoardView({ settings, expanded, onToggleExpand }: { settings: Settings; expanded: boolean; onToggleExpand: () => void }) {
  const g = useGame();
  const p = g.puzzle!;
  const drag = useDrag();
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgHost = useRef<HTMLDivElement>(null);
  const [box, setBox] = useState({ w: 300, h: 300 });
  const [view, setViewRaw] = useState<View>(() => viewMemory.get(p.fingerprint) ?? { z: 1, x: 0, y: 0 });
  const setView = useCallback(
    (v: View | ((old: View) => View)) =>
      setViewRaw((old) => {
        const nv = typeof v === 'function' ? v(old) : v;
        viewMemory.set(p.fingerprint, nv);
        return nv;
      }),
    [p.fingerprint],
  );
  const [cursor, setCursor] = useState<number | null>(null);
  const [pending, setPending] = useState<number | null>(null);
  const [labels, setLabels] = useState(true);
  const lastPinch = useRef(0);
  const viewRef = useRef(view);
  viewRef.current = view;

  const vbW = p.cols * CELL + MARGIN * 2,
    vbH = p.rows * CELL + MARGIN * 2;

  useLayoutEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setBox({ w: el.clientWidth, h: el.clientHeight }));
    ro.observe(el);
    setBox({ w: el.clientWidth, h: el.clientHeight });
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    setViewRaw(viewMemory.get(p.fingerprint) ?? { z: 1, x: 0, y: 0 });
    setCursor(null);
    setPending(null);
  }, [p.fingerprint]);

  const scale = Math.min(box.w / vbW, box.h / vbH) || 0.01;
  const bw = vbW * scale,
    bh = vbH * scale;
  const ox = (box.w - bw) / 2,
    oy = (box.h - bh) / 2;

  const clamp = useCallback(
    (v: View): View => {
      const z = Math.min(5, Math.max(1, v.z));
      const minX = Math.min(0, box.w - ox - bw * z),
        maxX = Math.max(0, -ox);
      const minY = Math.min(0, box.h - oy - bh * z),
        maxY = Math.max(0, -oy);
      if (z === 1) return { z, x: 0, y: 0 };
      return { z, x: Math.min(maxX, Math.max(minX, v.x)), y: Math.min(maxY, Math.max(minY, v.y)) };
    },
    [box.w, box.h, bw, bh, ox, oy],
  );

  const zoomAt = useCallback(
    (factor: number, cx: number, cy: number) => {
      setView((v) => {
        const z = Math.min(5, Math.max(1, v.z * factor));
        const k = z / v.z;
        // keep the point (cx, cy) (relative to the box origin) fixed
        const px = cx - ox,
          py = cy - oy;
        return clamp({ z, x: px - (px - v.x) * k, y: py - (py - v.y) * k });
      });
    },
    [clamp, ox, oy],
  );

  /** Board coordinates (viewBox units, origin at the top-left square) for a client point. */
  const toBoard = useCallback(
    (clientX: number, clientY: number) => {
      const host = svgHost.current;
      if (!host) return null;
      const r = host.getBoundingClientRect();
      if (r.width === 0) return null;
      const ux = ((clientX - r.left) / r.width) * vbW - MARGIN;
      const uy = ((clientY - r.top) / r.height) * vbH - MARGIN;
      return { ux, uy, inside: clientX >= r.left && clientX <= r.right && clientY >= r.top && clientY <= r.bottom };
    },
    [vbW, vbH],
  );

  const cellAt = useCallback(
    (x: number, y: number) => {
      const b = toBoard(x, y);
      if (!b) return null;
      const c = Math.floor(b.ux / CELL),
        r = Math.floor(b.uy / CELL);
      if (r < 0 || c < 0 || r >= p.rows || c >= p.cols) return null;
      const wrap = wrapRef.current?.getBoundingClientRect();
      if (wrap && (x < wrap.left || x > wrap.right || y < wrap.top || y > wrap.bottom)) return null;
      return r * p.cols + c;
    },
    [toBoard, p.rows, p.cols],
  );

  useEffect(() => {
    boardApi.cellAt = cellAt;
    boardApi.overBoard = (x, y) => {
      const wrap = wrapRef.current?.getBoundingClientRect();
      return !!wrap && x >= wrap.left && x <= wrap.right && y >= wrap.top && y <= wrap.bottom;
    };
  }, [cellAt]);

  // ---------------------------------------------------------------- pointers
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<{
    kind: 'none' | 'tap' | 'pan' | 'pinch' | 'drag';
    sx: number;
    sy: number;
    v0: View;
    d0: number;
    m0: { x: number; y: number };
    timer: number | null;
    consumed: boolean;
    cancelDrag?: () => void;
  }>({ kind: 'none', sx: 0, sy: 0, v0: view, d0: 1, m0: { x: 0, y: 0 }, timer: null, consumed: false });

  const relPoint = (x: number, y: number) => {
    const r = wrapRef.current!.getBoundingClientRect();
    return { x: x - r.left, y: y - r.top };
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    audio.unlock();
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const gs = gesture.current;
    if (pointers.current.size === 2) {
      gs.cancelDrag?.();
      if (gs.timer) clearTimeout(gs.timer);
      const [a, b] = [...pointers.current.values()];
      gs.kind = 'pinch';
      gs.d0 = Math.hypot(a.x - b.x, a.y - b.y) || 1;
      gs.m0 = relPoint((a.x + b.x) / 2, (a.y + b.y) / 2);
      gs.v0 = viewRef.current;
      return;
    }
    if (pointers.current.size > 2) return;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
    gs.kind = 'tap';
    gs.sx = e.clientX;
    gs.sy = e.clientY;
    gs.v0 = viewRef.current;
    gs.consumed = false;
    const cell = cellAt(e.clientX, e.clientY);
    const st = useGame.getState();
    const occ = cell !== null ? st.placements.indexOf(cell) : -1;
    gs.cancelDrag = undefined;
    if (occ >= 0 && st.status === 'playing') {
      // a token: it may be dragged; a plain tap falls through to tapCell
      (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
      gs.kind = 'drag';
      gs.cancelDrag = trackDrag(occ, e, true, () => handleTap(e.clientX, e.clientY));
      return;
    }
    if (cell !== null && st.status === 'playing') {
      gs.timer = window.setTimeout(() => {
        gs.timer = null;
        if (gs.kind !== 'tap') return;
        gs.consumed = true;
        useGame.getState().toggleCross(cell);
        audio.play('cross');
        try {
          navigator.vibrate?.(15);
        } catch {
          /* ignore */
        }
      }, 520);
    }
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const gs = gesture.current;
    if (gs.kind === 'pinch' && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      const m = relPoint((a.x + b.x) / 2, (a.y + b.y) / 2);
      const z = Math.min(5, Math.max(1, (gs.v0.z * d) / gs.d0));
      const k = z / gs.v0.z;
      const px = gs.m0.x - ox,
        py = gs.m0.y - oy;
      setView(clamp({ z, x: px - (px - gs.v0.x) * k + (m.x - gs.m0.x), y: py - (py - gs.v0.y) * k + (m.y - gs.m0.y) }));
      return;
    }
    if (gs.kind === 'tap' || gs.kind === 'pan') {
      const dx = e.clientX - gs.sx,
        dy = e.clientY - gs.sy;
      if (gs.kind === 'tap' && dx * dx + dy * dy > 64) {
        if (gs.timer) clearTimeout(gs.timer);
        gs.timer = null;
        gs.kind = viewRef.current.z > 1.01 ? 'pan' : 'none';
      }
      if (gs.kind === 'pan') setView(clamp({ z: gs.v0.z, x: gs.v0.x + dx, y: gs.v0.y + dy }));
    }
  };

  const onPointerUp = (e: React.PointerEvent) => {
    const gs = gesture.current;
    pointers.current.delete(e.pointerId);
    if (gs.timer) {
      clearTimeout(gs.timer);
      gs.timer = null;
    }
    if (gs.kind === 'pinch') {
      lastPinch.current = Date.now();
      if (pointers.current.size === 0) gs.kind = 'none';
      return;
    }
    // a finger left over from a pinch should not count as a tap
    if (Date.now() - lastPinch.current < 350) {
      gs.kind = 'none';
      return;
    }
    if (gs.kind === 'tap' && !gs.consumed) handleTap(e.clientX, e.clientY);
    if (gs.kind !== 'drag') gs.kind = 'none';
  };

  const handleTap = (x: number, y: number) => {
    const st = useGame.getState();
    const b = toBoard(x, y);
    if (!b) return;
    const c = Math.floor(b.ux / CELL),
      r = Math.floor(b.uy / CELL);
    if (r >= 0 && c >= 0 && r < p.rows && c < p.cols) {
      const cell = r * p.cols + c;
      setCursor(null);
      // tiny squares on a phone: the first tap previews, a second tap on the same square confirms
      const onScreen = (bw / vbW) * CELL * viewRef.current.z;
      const willChange = st.mode !== 'inspect' && st.status === 'playing' && !(st.mode === 'place' && st.selected === null && st.placements.indexOf(cell) < 0) && !(st.mode === 'note' && st.selected === null);
      if (willChange && onScreen < CONFIRM_BELOW_PX && pending !== cell) {
        setPending(cell);
        st.showToast(`Squares are very small at this zoom. Tap R${r + 1} C${c + 1} again to confirm, or zoom in.`);
        audio.play('click');
        return;
      }
      setPending(null);
      const before = st.placements.join(',');
      const crossesBefore = st.crosses[cell];
      const notesBefore = st.notes[cell];
      st.tapCell(cell);
      const after = useGame.getState();
      if (after.placements.join(',') !== before) audio.play('place');
      else if (after.crosses[cell] !== crossesBefore) audio.play('cross');
      else if (after.notes[cell] !== notesBefore) audio.play('note');
      else audio.play('click');
      return;
    }
    // coordinate gutters: highlight a row or column
    if (c < 0 && r >= 0 && r < p.rows) {
      st.highlight({ row: st.hlRow === r ? null : r });
      audio.play('click');
    } else if (r < 0 && c >= 0 && c < p.cols) {
      st.highlight({ col: st.hlCol === c ? null : c });
      audio.play('click');
    }
  };

  const onWheel = (e: React.WheelEvent) => {
    const pt = relPoint(e.clientX, e.clientY);
    zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, pt.x, pt.y);
  };

  // wheel must be non-passive to prevent page zoom/scroll
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const h = (e: WheelEvent) => e.preventDefault();
    el.addEventListener('wheel', h, { passive: false });
    return () => el.removeEventListener('wheel', h);
  }, []);

  const onContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    const cell = cellAt(e.clientX, e.clientY);
    if (cell === null) return;
    const st = useGame.getState();
    if (st.placements.includes(cell)) return;
    st.toggleCross(cell);
    audio.play('cross');
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const st = useGame.getState();
    const C = p.cols;
    let cur = cursor ?? (st.selected !== null && st.placements[st.selected] >= 0 ? st.placements[st.selected] : 0);
    const r = Math.floor(cur / C),
      c = cur % C;
    let handled = true;
    switch (e.key) {
      case 'ArrowUp':
        cur = Math.max(0, r - 1) * C + c;
        break;
      case 'ArrowDown':
        cur = Math.min(p.rows - 1, r + 1) * C + c;
        break;
      case 'ArrowLeft':
        cur = r * C + Math.max(0, c - 1);
        break;
      case 'ArrowRight':
        cur = r * C + Math.min(C - 1, c + 1);
        break;
      case 'Enter':
      case ' ':
        st.tapCell(cur);
        audio.play('place');
        break;
      case 'x':
      case 'X':
        if (!st.placements.includes(cur)) {
          st.toggleCross(cur);
          audio.play('cross');
        }
        break;
      case 'Backspace':
      case 'Delete':
        st.clearCell(cur);
        audio.play('undo');
        break;
      default:
        handled = false;
    }
    if (handled) {
      e.preventDefault();
      e.stopPropagation();
      setCursor(cur);
    }
  };

  const cellPx = (bw / vbW) * CELL * view.z;
  const wrongSet = useMemo(() => new Set(g.wrong), [g.wrong]);
  // what to show on the map: tutorial first, then the hint, then a tapped clue term
  const hs = g.hint;
  const hintCells = g.coachCells.length ? g.coachCells : hs && hs.stage >= 3 ? hs.hint.cells : hs && hs.hint.kind === 'mistake' && hs.stage >= 2 ? hs.hint.cells : [];
  const coach = useCoach();
  const cands = coach.cands.length ? coach.cands : hs && hs.stage === 2 && hs.hint.kind === 'step' ? hs.hint.cands : [];
  let mark = g.mark ? { cells: g.mark.cells, style: g.mark.style } : null;
  if (coach.mark) mark = coach.mark;
  else if (hs && hs.hint.evidence.length && hs.stage < 3) mark = { cells: hs.hint.evidence, style: evidenceStyle(p, hs.hint.clueOf) };
  const hlRoom = g.hlRoom;
  const cursorCell = drag.person !== null ? drag.over : cursor;

  return (
    <>
    <div className="board-wrap" ref={wrapRef} onPointerDown={onPointerDown} onPointerMove={onPointerMove} onPointerUp={onPointerUp} onPointerCancel={onPointerUp} onWheel={onWheel} onContextMenu={onContextMenu} onKeyDown={onKeyDown} tabIndex={0} aria-label="Crime scene board. Use arrow keys to move, Enter to place the selected character, X to cross out a square.">
      <div
        className="board-inner"
        style={{
          left: ox,
          top: oy,
          width: bw,
          height: bh,
          transform: `translate(${view.x}px, ${view.y}px) scale(${view.z})`,
        }}
      >
        <div ref={svgHost} className="board-host">
          <Board
            puzzle={p}
            state={{ placements: g.placements, crosses: g.crosses, notes: g.notes }}
            selected={g.selected}
            cursor={cursorCell}
            hlRow={g.hlRow}
            hlCol={g.hlCol}
            hlRoom={hlRoom}
            hintCells={hintCells}
            wrongPeople={wrongSet}
            assist={settings.assist}
            showCoords={settings.coords}
            highContrast={settings.highContrast}
            graphic={settings.gruesome}
            cellPx={cellPx}
            dragging={drag.fromBoard ? drag.person : null}
            mark={mark}
            cands={cands}
            inspect={g.mode === 'inspect' ? g.inspected : null}
            pending={pending}
            showLabels={labels}
          />
        </div>
      </div>
    </div>
      <div className="zoom-ctl" onPointerDown={(e) => e.stopPropagation()}>
        <button className={'icon-btn sm' + (expanded ? ' on' : '')} onClick={onToggleExpand} aria-label={expanded ? 'Show the evidence again' : 'Expand the board'} aria-pressed={expanded} title={expanded ? 'Exit expanded board' : 'Expand board'}>
          <Icon name={expanded ? 'shrink' : 'expand'} />
        </button>
        <button className={'icon-btn sm' + (labels ? '' : ' off')} onClick={() => setLabels(!labels)} aria-label={labels ? 'Hide room names' : 'Show room names'} aria-pressed={labels} title={labels ? 'Hide room names' : 'Show room names'}>
          <Icon name="label" />
        </button>
        <button className="icon-btn sm" onClick={() => zoomAt(1.35, box.w / 2, box.h / 2)} aria-label="Zoom in" title="Zoom in">
          <Icon name="zoomIn" />
        </button>
        <button className="icon-btn sm" onClick={() => zoomAt(1 / 1.35, box.w / 2, box.h / 2)} aria-label="Zoom out" title="Zoom out" disabled={view.z <= 1.001}>
          <Icon name="zoomOut" />
        </button>
        <button className="icon-btn sm" onClick={() => setView({ z: 1, x: 0, y: 0 })} aria-label="Fit board to screen" title="Fit to screen" disabled={view.z <= 1.001}>
          <Icon name="fit" />
        </button>
        <span className="zoom-level" aria-live="polite">{Math.round(view.z * 100)}%</span>
      </div>
    </>
  );
}

/** The token that follows the pointer while dragging. */
export function DragGhost() {
  const d = useDrag();
  const p = useGame((s) => s.puzzle);
  if (d.person === null || !p) return null;
  const size = 72;
  return (
    <div className="drag-ghost" style={{ left: d.x - size / 2, top: d.y - size * 0.9 }}>
      <svg width={size} height={size} viewBox="0 0 100 100">
        <defs>
          <clipPath id="tokenClip">
            <circle cx={50} cy={50} r={50} />
          </clipPath>
          <clipPath id="tokenClip2">
            <circle cx={50} cy={48} r={33} />
          </clipPath>
        </defs>
        {tokenFor(p, d.person, 6, 6, 88, { selected: true })}
      </svg>
    </div>
  );
}
