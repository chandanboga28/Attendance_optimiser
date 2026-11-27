import { build } from 'vite';
import react from '@vitejs/plugin-react';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

async function runBuild() {
  console.log('[Build] 1/3 Compiling popup and background service worker...');
  await build({
    plugins: [react()],
    build: {
      outDir: 'dist',
      emptyOutDir: true,
      rollupOptions: {
        input: {
          popup: resolve(__dirname, 'src/popup/index.html'),
          background: resolve(__dirname, 'src/background/service-worker.js'),
        },
        output: {
          entryFileNames: (chunkInfo) => {
            if (chunkInfo.name === 'background') {
              return 'src/background/service-worker.js';
            }
            return 'assets/[name]-[hash].js';
          },
          chunkFileNames: 'assets/[name]-[hash].js',
          assetFileNames: 'assets/[name]-[hash].[ext]',
        },
      },
    },
  });

  console.log('[Build] 2/3 Compiling isolated content script (IIFE)...');
  await build({
    configFile: false,
    build: {
      outDir: 'dist',
      emptyOutDir: false,
      rollupOptions: {
        input: {
          content: resolve(__dirname, 'src/content/content-script.js'),
        },
        output: {
          format: 'iife',
          entryFileNames: 'src/content/content-script.js',
          inlineDynamicImports: true,
        },
      },
    },
  });

  console.log('[Build] 3/3 Compiling MAIN-world in-page observer (IIFE)...');
  await build({
    configFile: false,
    build: {
      outDir: 'dist',
      emptyOutDir: false,
      rollupOptions: {
        input: {
          observer: resolve(__dirname, 'src/content/inpage-observer.js'),
        },
        output: {
          format: 'iife',
          entryFileNames: 'src/content/inpage-observer.js',
          inlineDynamicImports: true,
        },
      },
    },
  });

  console.log('[Build] Extension successfully compiled into dist/');
}

runBuild().catch((err) => {
  console.error('[Build] Failed:', err);
  process.exit(1);
});
