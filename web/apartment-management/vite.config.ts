import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';
import { apiEklentisi } from './server/eklenti.ts';

// çalıştırmak için: npx vite --port 5173
// apiEklentisi = backend kısmı (giriş, aidat vs.), ayrı sunucu açmamak için vite içine ekledik
export default defineConfig({
  plugins: [react(), tailwindcss(), apiEklentisi()],
  server: {
    port: 5173,
    // veri.json değişince vite sayfayı yenilemesin diye
    watch: { ignored: ['**/veri.json', '**/veri.json.tmp', '**/claude-anahtar.txt'] },
  },
});
