# exam-practice-simulator

A small web application for practising a certification exam, for one person on their own computer. You import a JSON file with a course's questions, choose how many questions the test has, and answer them one at a time. Only at the end does it show your score, and the correct answers to the questions you failed.

**Status:** the specification and the implementation plan are agreed, and the first phase is next. There is nothing to run yet.

The repository has no exam questions: you bring your own question file. Its format is in [Appendix A of the specification](docs/SPECIFICATION.md#appendix-a-question-file-format).

The project is built in phases with [phase-kit](https://github.com/davamix/phase-kit), from the [specification](docs/SPECIFICATION.md) and the [implementation plan](docs/IMPLEMENTATION_PLAN.md).
