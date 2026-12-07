import { startApp } from './ui/app.ts';

const root = document.querySelector<HTMLElement>('#app');
if (!root) throw new Error('The page has no #app element.');
startApp(root, Math.random);
