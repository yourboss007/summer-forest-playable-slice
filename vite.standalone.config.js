import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
  plugins: [viteSingleFile({ removeViteModuleLoader: true })],
  build: {
    target: 'es2018',
    sourcemap: false,
    cssCodeSplit: false,
    assetsInlineLimit: 100000000,
    modulePreload: false,
    outDir: 'dist-standalone',
    emptyOutDir: true,
  },
});
