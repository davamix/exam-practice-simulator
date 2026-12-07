import { text } from './ui/text.ts';

const app = document.querySelector<HTMLElement>('#app');
if (!app) throw new Error('The page has no #app element.');

const heading = document.createElement('h1');
heading.textContent = text.appName;
const notice = document.createElement('p');
notice.textContent = text.nothingYet;
app.replaceChildren(heading, notice);
