# exam-practice-simulator

A small web application for practising a certification exam, for one person on their own computer. You import a JSON file with a course's questions, choose how many questions the test has, and answer them one at a time. Only at the end does it show your score, and the correct answers to the questions you failed.

## Get it

Download `exam-practice-simulator-<version>.html` from the [latest release](https://github.com/davamix/exam-practice-simulator/releases/latest). That one file is the whole app, and there is nothing to install. It is made for Microsoft Edge on Windows 11.

## Use it

1. Double-click the file. It opens in your browser, and works without an internet connection.
2. Choose "Import a question file", and then your file.
3. Set the number of questions, and start the test.

   <img src="docs/images/main-screen.png" width="560" alt="The main screen with a course loaded: its name, the number of questions for the test, and the button to start it">

4. Answer each question to go on to the next one. "Choose 2" means that the question needs two options. Until you finish, you can go back and change any answer.

   <img src="docs/images/question.png" width="560" alt="Question 2 of 5, which says “Choose 2”: two options are selected, and the others are disabled">

5. Finish the test. You see your score, and each question you failed with the correct options, yours, and the explanations that the file has.

   <img src="docs/images/review.png" width="560" alt="The end of the test: 3 of 5 correct, and the two failed questions with the correct options, the user’s answers and the explanations">

After that, "New test" starts again with the same file. The pictures show the invented course of [lighthouse.json](tests/fixtures/lighthouse.json).

## Question files

The app comes without questions: you bring your own file.

If you are enrolled in a course on AWS Skill Builder, [aws-skillbuilder-printable](https://github.com/davamix/aws-skillbuilder-printable) can make the file from it. Its README says how. For any other course, [Appendix A of the specification](docs/SPECIFICATION.md#appendix-a-question-file-format) describes the format.

To try the app first, use [lighthouse.json](tests/fixtures/lighthouse.json), an invented course with 5 questions: GitHub shows it with a button to download it.

## What it keeps

Nothing. Your questions, answers and scores never leave the browser, and they are gone when you close or reload the page. So you import your file again each time you open the app. To update the app, replace the old file with the new one.

## Build it

You need Node.js 24 and, for the tests, Microsoft Edge.

```bash
npm ci
npm run build
```

This makes `dist/exam-practice-simulator.html`, the file that a release has. `npm run check` runs every check.

## How it is made

The project is built in phases with [phase-kit](https://github.com/davamix/phase-kit), from the [specification](docs/SPECIFICATION.md) and the [implementation plan](docs/IMPLEMENTATION_PLAN.md).

## Licence

[MIT](LICENSE). It doesn't cover question files: each has its own terms.
