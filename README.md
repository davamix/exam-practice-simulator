# exam-practice-simulator

A small web application for practising a certification exam, for one person on their own computer. You import a JSON file with a course's questions, choose how many questions the test has, and answer them one at a time. Only at the end does it show your score, and the correct answers to the questions you failed.

**Status:** in development. The rules are built and tested, from checking a question file to the score, but they have no screens yet: the app opens, and there is nothing to practise with.

The repository has no exam questions: you bring your own question file. Its format is in [Appendix A of the specification](docs/SPECIFICATION.md#appendix-a-question-file-format).

## Build it

You need Node.js 24 and, for the tests, Microsoft Edge.

```bash
npm ci
npm run build
```

This makes `dist/exam-practice-simulator.html`. Double-click it to open the app: it is one file, and it needs no server and no internet connection. `npm run check` runs every check.

## How it is made

The project is built in phases with [phase-kit](https://github.com/davamix/phase-kit), from the [specification](docs/SPECIFICATION.md) and the [implementation plan](docs/IMPLEMENTATION_PLAN.md).
