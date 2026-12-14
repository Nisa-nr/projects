import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig} from 'vite';

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      // AI Studio'da DISABLE_HMR ortam değişkeniyle anlık yenileme (HMR) kapatılıyor.
      // Orada dosyalar düzenlenirken ekran titremesin diye dosya izleme de kapalı, burayı değiştirmeyin.
      hmr: process.env.DISABLE_HMR !== 'true',
      // DISABLE_HMR açıksa dosya izlemeyi kapatıp işlemciyi yormuyoruz.
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
