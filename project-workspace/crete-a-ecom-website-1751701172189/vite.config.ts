```
import { defineConfig } from 'vite';
import reactRefresh from '@vitejs/plugin-react-refresh';
import { resolve } from 'path';

export default defineConfig({
  plugins: [reactRefresh()],
  build: {
    outDir: 'public',
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src'),
    },
  },
});