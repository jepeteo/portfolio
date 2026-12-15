import { defineConfig } from "vite"
import react from "@vitejs/plugin-react"
import path from "path"
import { previewNotFoundPlugin } from "./vite.previewNotFound.js"
import { contactApiPlugin } from "./vite.contactApi.js"

const assetFileNames = (assetInfo) => {
  if (assetInfo.name?.endsWith(".css")) {
    return "assets/css/[name]-[hash].css"
  }
  if (assetInfo.name?.match(/\.(png|jpe?g|svg|gif|tiff|bmp|ico)$/i)) {
    return "assets/images/[name]-[hash][extname]"
  }
  if (assetInfo.name?.match(/\.(woff2?|eot|ttf|otf)$/i)) {
    return "assets/fonts/[name]-[hash][extname]"
  }
  return "assets/[name]-[hash][extname]"
}

// CSS imports are client-only. The SSR bundle runs in Node and must not
// try to load stylesheets.
const stubCssForSsr = {
  name: "stub-css-for-ssr",
  enforce: "pre",
  resolveId(id) {
    if (id.endsWith(".css") || id.includes(".css?")) return "\0ssr-css:" + id
  },
  load(id) {
    if (id.startsWith("\0ssr-css:")) return "export default {}"
  },
}

// https://vitejs.dev/config/
export default defineConfig(({ isSsrBuild }) => ({
  plugins: [
    react(),
    isSsrBuild ? stubCssForSsr : null,
    isSsrBuild ? null : previewNotFoundPlugin(),
    isSsrBuild ? null : contactApiPlugin(),
  ].filter(Boolean),
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
      "@components": path.resolve(__dirname, "./src/components"),
    },
    extensions: [".js", ".jsx", ".ts", ".tsx", ".json"]
  },
  build: {
    modulePreload: {
      resolveDependencies: (_filename, deps) =>
        deps.filter(
          (dep) =>
            !dep.includes("framer-motion") &&
            !dep.includes("ProofHighlights") &&
            !dep.includes("FeaturedCaseStudies") &&
            !dep.includes("MotionSection") &&
            !dep.includes("MotionCard")
        ),
    },
    // Enhanced build optimization for 2025
    target: 'es2020',
    cssCodeSplit: true,
    sourcemap: false, // Disable sourcemaps in production for smaller bundles
    minify: isSsrBuild ? false : "esbuild",
    manifest: isSsrBuild ? false : "vite-manifest.json",
    rollupOptions: {
      ...(isSsrBuild
        ? { input: path.resolve(__dirname, "src/entry-server.tsx") }
        : {}),
      output: isSsrBuild
        ? {
            entryFileNames: "entry-server.js",
            chunkFileNames: "chunks/[name]-[hash].js",
            assetFileNames,
          }
        : {
        // Keep react/jsx-runtime in react-vendor. Listing only package names in
        // manualChunks can park jsx-runtime inside framer-motion, which forces
        // every route to download motion before the app can render.
        manualChunks(id) {
          if (!id.includes("node_modules")) return

          if (
            id.includes("framer-motion") ||
            id.includes("/motion/") ||
            id.includes("\\motion\\")
          ) {
            return "framer-motion"
          }

          if (
            id.includes("react-dom") ||
            id.includes("/react/") ||
            id.includes("\\react\\") ||
            id.includes("scheduler")
          ) {
            return "react-vendor"
          }

          if (id.includes("lucide-react")) {
            return "ui-vendor"
          }

          if (id.includes("react-typed")) {
            return "utils"
          }
        },
        // Optimize chunk file names
        chunkFileNames: (chunkInfo) => {
          const facadeModuleId = chunkInfo.facadeModuleId
          if (facadeModuleId) {
            if (facadeModuleId.includes('components/')) {
              return 'assets/components/[name]-[hash].js'
            }
            if (facadeModuleId.includes('utils/')) {
              return 'assets/utils/[name]-[hash].js'
            }
          }
          return 'assets/[name]-[hash].js'
        },
        assetFileNames,
      },
      // Don't externalize anything - keep everything bundled
      external: [],
    },
    // Performance optimizations
    chunkSizeWarningLimit: 600, // Surface chunks larger than ~600KB (don't hide bloat)
    assetsInlineLimit: 4096, // Inline assets smaller than 4KB
    outDir: isSsrBuild ? "dist/server" : "dist",
    emptyOutDir: true,
  },
  ssr: {
    // Bundle dependencies so the prerender step can import one Node file.
    noExternal: true,
  },
  // Enhanced development server
  server: {
    host: true,
    port: 5173,
    // Enable HTTP/2 for development
    https: false,
    // Preload important modules
    warmup: {
      clientFiles: [
        './src/components/sections/Hero.tsx',
        './src/components/sections/Skills.tsx',
        './src/components/sections/Contact.tsx',
      ],
    },
  },
  preview: {
    host: true,
    port: 4173,
  },
  // Optimize dependencies
  optimizeDeps: {
    include: [
      'react',
      'react-dom',
      'framer-motion',
      'lucide-react',
    ],
    // Force optimization of specific dependencies
    force: true,
  },
  // CSS optimization
  css: {
    devSourcemap: false,
    preprocessorOptions: {
      // Enable CSS optimization
    },
  },
  // Experimental features for 2025
  experimental: {
    // Enable build-time optimizations
    renderBuiltUrl(filename, { hostType }) {
      if (hostType === 'js') {
        return { js: `"${filename}"` }
      }
      return { relative: true }
    },
  },
  test: {
    environment: "jsdom",
    globals: true,
    setupFiles: "./src/test/setup.ts",
    include: ["src/**/*.test.{ts,tsx}", "lib/**/*.test.ts"],
  },
}))
