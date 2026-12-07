// The review screen: the score and the failed questions.
import type { StateOf } from '../core/app-state.ts';
import type { FailedQuestion, TestResult } from '../core/marking.ts';
import type { Option } from '../core/question-file.ts';
import { button, element, heading } from './elements.ts';
import type { Screen, Send } from './screen.ts';
import { text } from './text.ts';

export function createReviewScreen(send: Send): Screen<StateOf<'review'>> {
  const title = heading(1, '');
  const top = element('div', 'top', title, button(text.newTest, () => send({ type: 'new-test' })));
  const root = element('div', 'screen');
  let shown: TestResult | null = null;

  return {
    element: root,
    update({ result }) {
      if (result === shown) return null;
      shown = result;
      title.textContent = text.score(result);
      root.replaceChildren(top, ...createFailedList(result.failed));
      return title;
    },
  };
}

/** The failed questions with their heading, or the sentence that says that there are none (RV-7). */
function createFailedList(failed: readonly FailedQuestion[]): HTMLElement[] {
  if (failed.length === 0) return [element('p', '', text.noneFailed)];
  // The list's own numbers are the questions' places in it.
  return [element('h2', '', text.failedQuestions(failed.length)), element('ol', 'failed', ...failed.map(createFailedQuestion))];
}

function createFailedQuestion({ question, options, answer }: FailedQuestion): HTMLElement {
  const parts: HTMLElement[] = [
    element('h3', 'stem', question.stem),
    element('ul', '', ...options.map((option) => createOption(option, answer.has(option.key)))),
  ];
  if (question.explanation !== null) {
    parts.push(element('p', '', element('strong', '', text.explanation), ' ', question.explanation));
  }
  parts.push(element('div', 'secondary',
    element('p', '', text.sourceLesson(question)),
    element('p', '', text.sourceKeys(question)),
  ));
  return element('li', '', ...parts);
}

/** An option with its marks, and with its explanation if it has one (RV-3 to RV-5). */
function createOption({ text: optionText, correct, explanation }: Option, selected: boolean): HTMLElement {
  const parts: HTMLElement[] = [element('span', 'text', optionText)];
  if (correct || selected) {
    // The words say the same as the symbol, so a screen reader needs only them.
    const symbol = element('span', 'symbol', correct ? text.correctSymbol : text.wrongSymbol);
    symbol.setAttribute('aria-hidden', 'true');
    const words = correct ? (selected ? text.correctAndSelected : text.correctOnly) : text.selectedOnly;
    parts.unshift(symbol);
    parts.push(element('span', 'mark', words));
  }
  if (explanation !== null) parts.push(element('p', 'explanation', explanation));
  return element('li', correct ? 'answer correct' : selected ? 'answer wrong' : 'answer', ...parts);
}
