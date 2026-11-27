/**
 * Modern <dialog closedby="any"> light-dismiss fallback for browsers
 * without HTMLDialogElement.prototype.closedBy support (e.g. Safari).
 */
export function enhanceDialogs(root = document) {
  if ('closedBy' in HTMLDialogElement.prototype) return;
  root.querySelectorAll('dialog[closedby="any"]').forEach((dialog) => {
    if (dialog.dataset.lightDismissBound) return;
    dialog.dataset.lightDismissBound = 'true';
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const isDialogContent =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!isDialogContent) {
        dialog.close();
      }
    });
  });
}

/**
 * Helper to open a native modal dialog and ensure body/video cleanup on close.
 */
export function bindDialogVideoReset(dialog) {
  dialog.addEventListener('close', () => {
    dialog.querySelectorAll('iframe[data-src]').forEach((frame) => {
      frame.src = '';
    });
  });
}
