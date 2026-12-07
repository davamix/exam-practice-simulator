// Question files for the core tests and the app tests, made from the example of specification §4.4.
import example from './lighthouse.json' with { type: 'json' };

export type QuestionFile = typeof example;

/** A new copy of the example's file, as data that a test can change. */
export function lighthouse(): QuestionFile {
  return structuredClone(example);
}

/** A file with this many questions: the example's, repeated with new IDs, in modules of 10. */
export function generatedFile(count: number): QuestionFile {
  const twoDigits = (number: number) => String(number).padStart(2, '0');
  const questions = Array.from({ length: count }, (_, index) => {
    const module = Math.floor(index / 10) + 1;
    const number = (index % 10) + 1;
    return {
      ...structuredClone(example.questions[index % example.questions.length]!),
      id: `m${twoDigits(module)}-q${twoDigits(number)}`,
      module,
      moduleTitle: `Module ${module}: Generated`,
      number,
    };
  });
  return { ...lighthouse(), questions };
}
