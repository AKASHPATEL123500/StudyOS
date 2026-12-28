import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
export default defineConfig({
  base: './',
  plugins: [react(), VitePWA({
    registerType: 'autoUpdate',
    includeAssets: ['icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png'],
    manifest: {name:'FocusPilot 2027',short_name:'FocusPilot',description:'Personal learning and study progress tracker',theme_color:'#09090b',background_color:'#09090b',display:'standalone',start_url:'./',scope:'./',icons:[{src:'icons/icon-192.png',sizes:'192x192',type:'image/png',purpose:'any'},{src:'icons/icon-512.png',sizes:'512x512',type:'image/png',purpose:'any'},{src:'icons/maskable-512.png',sizes:'512x512',type:'image/png',purpose:'maskable'}]},
    workbox: {globPatterns:['**/*.{js,css,html,svg,png,woff2}'],navigateFallback:'index.html',runtimeCaching:[]}
  })],
});
