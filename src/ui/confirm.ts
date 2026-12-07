// The dialog that asks before the test ends (D-10).
import { button, element } from './elements.ts';

/** Asks in a dialog, and calls `onConfirm` only if the user confirms. */
export function askToConfirm(
  words: { readonly title: string; readonly detail: string; readonly confirm: string; readonly cancel: string },
  onConfirm: () => void,
): void {
  const title = element('h2', '', words.title);
  title.id = 'confirm-title';
  const detail = element('p', '', words.detail);
  detail.id = 'confirm-detail';
  const cancel = button(words.cancel, () => dialog.close());
  // Pressing Enter twice by mistake changes nothing (P3-D10).
  cancel.autofocus = true;
  const confirm = button(words.confirm, () => {
    // Closing gives the focus back to the button that asked. The new screen must set it after that.
    dialog.close();
    dialog.remove();
    onConfirm();
  });
  confirm.className = 'primary';

  const dialog = element('dialog', '', title, detail, element('div', 'buttons', cancel, confirm));
  dialog.setAttribute('aria-labelledby', title.id);
  dialog.setAttribute('aria-describedby', detail.id);
  // Esc closes it too.
  dialog.addEventListener('close', () => dialog.remove());
  document.body.append(dialog);
  dialog.showModal();
}
