import { defineConfig } from 'vite';
import { singleFile } from './build/single-file.ts';

export default defineConfig({
  build: {
    modulePreload: false,
  },
  plugins: [singleFile('exam-practice-simulator.html')],
});
