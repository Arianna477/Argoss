import { config } from "dotenv";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwind from "@tailwindcss/vite";
export default defineConfig({
  envDir: false,
  define: {
    "import.meta.env.VITE_BRAND": JSON.stringify(
      config({ processEnv: {}, quiet: true }).parsed?.VITE_BRAND ||
        "ARGOEXPREESSFOTOGRAFÍA",
    ),
  },
  plugins: [react(), tailwind()],
  server: {
    fs: {
      deny: [
        "**/.local/**",
        "**/.tools/**",
        "**/.cache/**",
        "**/.env*",
        "**/.git/**",
        "**/*.{pem,crt}",
      ],
    },
    host: "127.0.0.1",
    strictPort: true,
    proxy: { "/api": "http://127.0.0.1:3000" },
  },
});
