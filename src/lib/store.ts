import { useSyncExternalStore } from 'react'
import type { Project } from '../data/projects'

/** Tiny global UI store (no dependency) shared by the orbit, the project window and the pill nav. */
export interface WindowState {
  project: Project
  imageIndex: number
  /** Screen rect the window grows from and shrinks back into. */
  from: DOMRect | null
  /** Returns the current rect of the source tile, used when closing. */
  getRect?: () => DOMRect | null
}

interface State {
  win: WindowState | null
  detail: { project: Project } | null
  closing: number
}

let state: State = { win: null, detail: null, closing: 0 }
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((l) => l())

export const ui = {
  get: () => state,
  subscribe: (l: () => void) => {
    listeners.add(l)
    return () => listeners.delete(l)
  },
  openWindow(win: WindowState) {
    state = { ...state, win }
    emit()
  },
  /** Ask the open window to animate closed (it calls finishClose when done). */
  requestClose() {
    state = { ...state, closing: state.closing + 1 }
    emit()
  },
  finishClose() {
    state = { ...state, win: null }
    emit()
  },
  openDetail(project: Project) {
    state = { ...state, detail: { project } }
    emit()
  },
  closeDetail() {
    state = { ...state, detail: null }
    emit()
  },
}

export function useUI<T>(select: (s: State) => T): T {
  return useSyncExternalStore(ui.subscribe, () => select(ui.get()), () => select(ui.get()))
}
