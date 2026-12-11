import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  server: {
    host: "::",
    port: 8080, // http://localhost:8080
    hmr: { overlay: false },
  },
  plugins: [
    react(),
    // PWA: permite instalar o cardápio no celular e abri-lo offline.
    // Só funciona de verdade no build de produção (`npm run build`).
    VitePWA({
      registerType: "autoUpdate", // atualiza o app sozinho quando sai versão nova
      devOptions: { enabled: false },
      manifest: false, // usamos public/manifest.json (editado à mão)
      workbox: {
        runtimeCaching: [
          {
            // Guarda as fontes do Google por 1 ano para funcionar offline.
            urlPattern: /^https:\/\/fonts\.(googleapis|gstatic)\.com\/.*/i,
            handler: "CacheFirst",
            options: {
              cacheName: "google-fonts",
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 * 24 * 365 },
            },
          },
        ],
      },
    }),
  ],
  resolve: {
    // "@/..." aponta para "src/..." (ex.: import x from "@/lib/format")
    alias: { "@": path.resolve(__dirname, "./src") },
    dedupe: ["react", "react-dom", "react/jsx-runtime", "react/jsx-dev-runtime"],
  },
});
