// Keyboard and pointer input. Jumps are one-shot presses (Space, Up or
// W, or a click/tap), queued as bit flags and taken once by the loop, so
// a press between two frames is never lost and never counted twice.
// Pause (P or Escape) is queued the same way.
export const ACTION_JUMP = 1;
export const ACTION_PAUSE = 2;

const JUMP = new Set(['Space', 'ArrowUp', 'KeyW']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(target) {
  let actions = 0;

  window.addEventListener('keydown', (event) => {
    if (JUMP.has(event.code)) {
      if (!event.repeat) actions |= ACTION_JUMP;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else {
      return;
    }
    event.preventDefault();
  });
  target.addEventListener('pointerdown', () => {
    actions |= ACTION_JUMP;
  });

  return {
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
