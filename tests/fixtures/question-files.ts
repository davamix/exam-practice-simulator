// Question files for the core tests and the app tests, made from the example of specification §4.4.
import lighthouseFile from './lighthouse.json' with { type: 'json' };

/** A question file that the app accepts, as data that a test can change. */
export type QuestionFile = {
  version: number;
  course: string;
  generated: string;
  notice: string;
  questions: {
    id: string;
    module: number;
    moduleTitle: string;
    number: number;
    lesson: string;
    question: string;
    options: { key: string; text: string; correct: boolean; explanation: string | null }[];
    explanation: string | null;
  }[];
};

const example: QuestionFile = lighthouseFile;

/** A new copy of the example's file. */
export function lighthouse(): QuestionFile {
  return structuredClone(example);
}

/** A file with this many questions: those of `from`, by default the example, repeated with new IDs, in modules of 10. */
export function generatedFile(count: number, from: QuestionFile = example): QuestionFile {
  const twoDigits = (number: number) => String(number).padStart(2, '0');
  const questions = Array.from({ length: count }, (_, index) => {
    const module = Math.floor(index / 10) + 1;
    const number = (index % 10) + 1;
    return {
      ...structuredClone(from.questions[index % from.questions.length]!),
      id: `m${twoDigits(module)}-q${twoDigits(number)}`,
      module,
      moduleTitle: `Module ${module}: Generated`,
      number,
    };
  });
  return { ...structuredClone(from), questions };
}

type TextKind = 'stem' | 'option' | 'explanation' | 'key' | 'other';

/** The example, with each of its texts replaced. An explanation that is null stays null. */
function replaceTexts(replace: (text: string, kind: TextKind) => string): QuestionFile {
  const other = (text: string) => replace(text, 'other');
  const explanation = (text: string | null) => (text === null ? null : replace(text, 'explanation'));
  const { version, course, generated, notice, questions } = lighthouse();
  return {
    version,
    course: other(course),
    generated: other(generated),
    notice: other(notice),
    questions: questions.map((question) => ({
      ...question,
      id: other(question.id),
      moduleTitle: other(question.moduleTitle),
      lesson: other(question.lesson),
      question: replace(question.question, 'stem'),
      options: question.options.map((option) => ({
        ...option,
        key: replace(option.key, 'key'),
        text: replace(option.text, 'option'),
        explanation: explanation(option.explanation),
      })),
      explanation: explanation(question.explanation),
    })),
  };
}

/** What each long text ends with, so that a test sees that it is complete. */
export const END = 'END';

/**
 * The example, with every stem of 700 characters, every option of 250 and every explanation of 800 (NF-6).
 * 'words' repeats the example's own sentences. 'unbroken' has no spaces, in any text of the file. In both, the other
 * texts are long too: 200 characters, except the source keys.
 */
export function longTextsFile(kind: 'words' | 'unbroken'): QuestionFile {
  const sentences = example.questions.flatMap(({ question, explanation, options }) =>
    [question, explanation, ...options.map((option) => option.explanation)].filter((text) => text !== null));
  const lengths = { stem: 700, option: 250, explanation: 800, other: 200 };
  let count = 0;
  return replaceTexts((text, textKind) => {
    if (textKind === 'key') return text;
    // The number makes each text different, and each starts with another sentence, so that their lines break differently.
    const start = String(++count);
    const first = count % sentences.length;
    const words = [...sentences.slice(first), ...sentences, ...sentences].join(' ');
    const body = kind === 'words' ? ` ${words}` : words.replace(/[^a-z]/gi, '');
    return start + body.slice(0, lengths[textKind] - start.length - END.length) + END;
  });
}

/** What `markupFile` adds to each text. If the browser read it as HTML, the page would have these elements. */
const MARKUP =
  '<b>bold</b> <img src=x onerror=alert(1)> <script>alert(2)</script> <!-- no --> </label></main> **strong** _em_ ' +
  '`code` [link](https://example.com) &amp; &lt;i&gt; &#65; ‘it’s’ “so” — – … $20 $& $1 {{x}} %s © ™ é 日本 🗼';

/** The example, with HTML, Markdown, entities, typographic characters and symbols in every text of the file. */
export function markupFile(): QuestionFile {
  return replaceTexts((text) => `${text} ${MARKUP}`);
}
