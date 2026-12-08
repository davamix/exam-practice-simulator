import { defineConfig } from 'vite';
import { singleFile } from './build/single-file.ts';
import packageFile from './package.json' with { type: 'json' };

export default defineConfig({
  build: {
    modulePreload: false,
  },
  plugins: [singleFile('exam-practice-simulator.html', packageFile.version)],
});
