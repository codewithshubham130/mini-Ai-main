import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages serves the site from /mini-Ai-main/; Render serves it from /.
const base = process.env.GITHUB_PAGES === "true" ? "/mini-Ai-main/" : "/";

export default defineConfig({
  plugins: [react()],
  base,
});
