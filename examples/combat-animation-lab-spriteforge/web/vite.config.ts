import { defineConfig } from 'vite';
export default defineConfig({
  base:'./',
  build: {target:'es2022', assetsInlineLimit:0, cssCodeSplit:false, rollupOptions:{output:{inlineDynamicImports:true}}},
  server: {host:'127.0.0.1'},
  preview: {host:'127.0.0.1'}
});
