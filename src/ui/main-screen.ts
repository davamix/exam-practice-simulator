// The main screen: the import, the test length and the start.
import type { Loaded, StateOf } from '../core/app-state.ts';
import type { ImportProblem, QuestionBank } from '../core/question-file.ts';
import { parseTestLength } from '../core/test-length.ts';
import { button, element, heading } from './elements.ts';
import type { Screen, Send } from './screen.ts';
import { problemText, text } from './text.ts';

export function createMainScreen(send: Send): Screen<StateOf<'setup'>> {
  const title = heading(1, '', text.appName);
  const file = createFileInput(send);
  const importButton = button(text.importFirst, () => file.click());
  importButton.className = 'primary';
  // The import button keeps the focus after an import, so what changes is around it, in these three.
  const course = element('div', 'course', element('p', '', text.fileNeeded));
  const refusal = element('div', 'refusal');
  const test = element('div', 'setup');
  const lengthForm = createLengthForm(send);

  let isNew = true;
  let shownBank: QuestionBank | null = null;
  let shownProblem: ImportProblem | null = null;

  return {
    element: element('div', 'screen', title, course, importButton, file, refusal, test),
    update({ loaded, problem }) {
      if (loaded !== null && loaded.bank !== shownBank) {
        const { bank } = loaded;
        course.replaceChildren(element('h2', '', bank.course), element('p', '', text.courseSummary(bank)));
        importButton.textContent = text.importAnother;
        importButton.className = '';
        test.replaceChildren(lengthForm.element, element('p', 'secondary', bank.notice));
        shownBank = bank;
      }
      if (loaded !== null) lengthForm.update(loaded);
      if (problem !== shownProblem) {
        // Each refused file gets a new element, so it is announced again even if it says the same.
        refusal.replaceChildren(...(problem === null ? [] : [createRefusal(problem, loaded)]));
        shownProblem = problem;
      }
      const reading = isNew ? title : null;
      isNew = false;
      return reading;
    },
  };
}

/** The hidden control that opens the browser's file dialog. It sends the text of the file that the user chooses. */
function createFileInput(send: Send): HTMLInputElement {
  const input = element('input', '');
  input.type = 'file';
  input.accept = '.json';
  input.hidden = true;
  input.addEventListener('change', async () => {
    const file = input.files?.[0];
    // Otherwise, choosing the same file again wouldn't be a change.
    input.value = '';
    if (file === undefined) return;
    send({ type: 'import', text: await file.text().catch(() => null) });
  });
  return input;
}

function createRefusal(problem: ImportProblem, loaded: Loaded | null): HTMLElement {
  const sentences = [problemText(problem)];
  if (loaded !== null) sentences.push(text.stillLoaded(loaded.bank.course));
  const message = element('p', 'wrong', sentences.join(' '));
  message.setAttribute('role', 'alert');
  return message;
}

/** The test length and the button that starts the test. */
function createLengthForm(send: Send): { readonly element: HTMLElement; update(loaded: Loaded): void } {
  // A text field: with type="number", an entry that isn't a number would be read as an empty one (P3-D6).
  const field = element('input', '');
  field.type = 'text';
  field.inputMode = 'numeric';
  field.addEventListener('input', () => send({ type: 'set-length', entry: field.value }));
  const range = element('span', '');
  range.id = 'length-range';
  field.setAttribute('aria-describedby', range.id);
  const start = element('button', 'primary', text.startTest);

  const form = element('form', '',
    element('div', 'length', element('label', '', text.testLength, field), range),
    start,
  );
  // So that the browser doesn't write to disk what was typed (P3-D5).
  form.autocomplete = 'off';
  // Enter in the field also submits the form, except while the button is disabled.
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    send({ type: 'start' });
  });

  return {
    element: form,
    update({ bank, lengthEntry }) {
      const allowed = parseTestLength(lengthEntry, bank) !== null;
      const largest = bank.questions.length;
      // Only when it differs, so that the cursor doesn't jump while the user types.
      if (field.value !== lengthEntry) field.value = lengthEntry;
      field.setAttribute('aria-invalid', String(!allowed));
      range.textContent = allowed ? text.lengthRange(largest) : text.lengthNotAllowed(largest);
      range.className = allowed ? 'secondary' : 'wrong';
      start.disabled = !allowed;
    },
  };
}
