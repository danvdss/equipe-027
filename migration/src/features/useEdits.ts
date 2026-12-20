import { useState } from 'react'

type State<T> = { past: T[]; current: T; future: T[]; composing: boolean }
function start<T>(current: T): State<T> {
  return { current, past: [], future: [], composing: false }
}
export function useEdits<T>(initial: T) {
  const [state, set] = useState(() => start(initial))
  function edit(value: T, composing = false) {
    set((s) =>
      Object.is(value, s.current)
        ? { ...s, composing }
        : {
            past: s.composing ? s.past : [...s.past.slice(-79), s.current],
            current: value,
            future: [],
            composing,
          },
    )
  }
  function move(back: boolean) {
    set((s) => {
      const from = back ? s.past : s.future
      if (!from.length || s.composing) return s
      const current = from[from.length - 1]
      return back
        ? { ...s, current, past: from.slice(0, -1), future: [...s.future, s.current] }
        : { ...s, current, future: from.slice(0, -1), past: [...s.past, s.current] }
    })
  }
  return {
    current: state.current,
    edit,
    reset: (value: T) => set(start(value)),
    controls: {
      undo: !!state.past.length,
      redo: !!state.future.length,
      move,
      finish: () => set((s) => ({ ...s, composing: false })),
    },
  }
}
