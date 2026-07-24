import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// GitHub Pages project site is served under /experience_study_test/.
export default defineConfig({
  base: "/experience_study_test/",
  plugins: [react(), tailwindcss()],
});
