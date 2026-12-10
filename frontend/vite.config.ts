import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [
    tailwindcss(), // Включаем поддержку Tailwind внутри Vite
  ],
  optimizeDeps: {
    exclude: ['pyodide']
  },
  worker: {
    format: "es"
  }
});
