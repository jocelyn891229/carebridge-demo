import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// GitHub Pages 網址是 https://<帳號>.github.io/carebridge-demo/，所以 base 要設成 repo 名稱。
// 如果之後改用自己的網域或 Vercel，把 base 改回 '/'。
export default defineConfig({
  base: process.env.BASE_PATH || '/carebridge-demo/',
  build: {
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),          // 媒合網站
        prototype: resolve(import.meta.dirname, 'prototype/index.html'), // 舊的手機 App 原型
      },
    },
  },
});
