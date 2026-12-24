/** Missing in TypeScript, and in the browsers that don't have it, such as Safari. */
declare class CloseWatcher extends EventTarget {
  destroy(): void;
}

/** What closes each thing that is open. The last one is on top. */
const opened: (() => void)[] = [];

/** The components would close what is underneath a dialog instead of the dialog. */
function closeOnEscape(event: KeyboardEvent) {
  if (event.key !== 'Escape' || event.isComposing) return;
  // Otherwise the browser would go back too.
  event.preventDefault();
  event.stopImmediatePropagation();
  opened.at(-1)?.();
}

/**
 * Calls `close` when the user goes back on Android, instead of leaving the app,
 * or presses Escape. The last one that was opened goes first. Call the result
 * once it is closed.
 */
export function onBack(close: () => void): () => void {
  if (opened.push(close) === 1) {
    document.addEventListener('keydown', closeOnEscape, true);
  }
  const watcher = 'CloseWatcher' in window ? new CloseWatcher() : undefined;
  watcher?.addEventListener('close', close);

  return () => {
    const index = opened.indexOf(close);
    if (index === -1) return;
    opened.splice(index, 1);
    if (opened.length === 0) {
      document.removeEventListener('keydown', closeOnEscape, true);
    }
    watcher?.destroy();
  };
}
