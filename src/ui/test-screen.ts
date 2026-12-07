// The test screen: one question at a time, and the navigation. It draws a `TestView`, and nothing else of the state.
import type { StateOf } from '../core/app-state.ts';
import { viewTest } from '../core/test-session.ts';
import type { TestView } from '../core/test-session.ts';
import { askToConfirm } from './confirm.ts';
import { button, element, heading } from './elements.ts';
import type { Screen, Send } from './screen.ts';
import { text } from './text.ts';

/** A part of the screen that is made again for each question, and updated while the user is on it. */
interface Part {
  readonly element: HTMLElement;
  update(view: TestView): void;
}

export function createTestScreen(send: Send): Screen<StateOf<'test'>> {
  const title = element('h1', '');
  const abandon = button(text.abandonTest, () => askToConfirm(text.askToAbandon, () => send({ type: 'abandon' })));
  const top = element('div', 'top', title, abandon);
  const root = element('div', 'screen');
  let shown: { readonly position: number; readonly stem: HTMLElement; readonly parts: readonly Part[] } | null = null;

  return {
    element: root,
    update({ session }) {
      const view = viewTest(session);
      const isNew = shown?.position !== view.position;
      if (shown === null || isNew) {
        const stem = heading(2, 'stem', view.stem);
        const parts = [createQuestion(view, stem, send), createNavigation(view, send)];
        shown = { position: view.position, stem, parts };
        title.textContent = text.position(view.position, view.testLength);
        root.replaceChildren(top, ...parts.map((part) => part.element));
      }
      // Only `checked` and `disabled` change here, so the focus stays on the option.
      for (const part of shown.parts) part.update(view);
      return isNew ? shown.stem : null;
    },
  };
}

/** The stem, "Choose N" and the options. */
function createQuestion(view: TestView, stem: HTMLElement, send: Send): Part {
  const choose = element('p', 'choose', text.choose(view.choose));
  choose.id = 'choose';
  const controls = view.options.map(({ key }) => {
    const control = element('input', '');
    control.type = view.choose === 1 ? 'radio' : 'checkbox';
    control.name = 'option';
    // The key stays in this function. In the page, it could hint at the answer (P3-D11).
    control.addEventListener('change', () => send({ type: control.checked ? 'select' : 'clear', key }));
    return control;
  });
  const options = view.options.map((option, index) =>
    element('label', 'option', controls[index]!, element('span', '', option.text)));

  const question = element('fieldset', '', element('legend', '', stem), choose, ...options);
  question.setAttribute('aria-describedby', choose.id);
  const form = element('form', '', question);
  // So that the browser doesn't write to disk what is selected (P3-D5).
  form.autocomplete = 'off';
  // Edge doesn't submit this form with Enter on an option, but the HTML standard says that a browser does (P3-D16).
  form.addEventListener('submit', (event) => event.preventDefault());

  return {
    element: form,
    update({ options }) {
      options.forEach(({ selected, enabled }, index) => {
        controls[index]!.checked = selected;
        controls[index]!.disabled = !enabled;
      });
    },
  };
}

/** The four navigation buttons. On the final question, the one that finishes the test replaces two of them (TQ-12). */
function createNavigation({ onFinalQuestion }: TestView, send: Send): Part {
  const buttons = {
    first: button(text.first, () => send({ type: 'first' })),
    previous: button(text.previous, () => send({ type: 'previous' })),
    next: button(text.next, () => send({ type: 'next' })),
    final: button(text.final, () => send({ type: 'final' })),
    finish: button(text.finishTest, () => askToConfirm(text.askToFinish, () => send({ type: 'finish' }))),
  };
  buttons.next.className = 'primary';
  buttons.finish.className = 'primary';
  const { first, previous, next, final, finish } = buttons;

  return {
    element: element('div', 'navigation',
      element('div', 'buttons', first, previous),
      element('div', 'buttons', ...(onFinalQuestion ? [finish] : [next, final])),
    ),
    update({ available }) {
      first.disabled = !available.first;
      previous.disabled = !available.previous;
      next.disabled = !available.next;
      final.disabled = !available.final;
      finish.disabled = !available.finish;
    },
  };
}
