import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// VITE_BASE decides where the site lives:
//   "/"             local dev and custom domains (default)
//   "/hh-enterprise/"  GitHub Pages project site (the workflow sets this for you)
export default defineConfig({
  base: process.env.VITE_BASE || "/",
  plugins: [react()],
  build: {
    chunkSizeWarningLimit: 900,
    rollupOptions: {
      output: {
        // React gets its own chunk on purpose: otherwise Rollup folds it into the three chunk
        // (a dependency of @react-three/fiber), and all of three.js loads on every page.
        manualChunks(id) {
          if (!id.includes("node_modules")) return undefined;
          if (/[\\/]node_modules[\\/](react|react-dom|scheduler|react-router|react-router-dom|@remix-run)[\\/]/.test(id)) return "react";
          if (/[\\/]node_modules[\\/](three|@react-three|react-reconciler|its-fine|zustand|suspend-react)[\\/]/.test(id)) return "three";
          if (/[\\/]node_modules[\\/](gsap|lenis)[\\/]/.test(id)) return "motion";
          return undefined;
        },
      },
    },
  },
});
