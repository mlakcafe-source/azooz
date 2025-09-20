import { defineConfig } from "vite";
import react from "@vitejs/plugin-react-swc";
import path from "path";

export default defineConfig({
    server: {
        host: "::",
        port: 8080,
    },
    plugins: [react()],
    resolve: {
        alias: {
            "@": path.resolve(__dirname, "./src"),
        },
    },
    // الإعدادات الحرجة للبناء
    base: "./", // MUST be "./" for Electron
    build: {
        outDir: "dist",
        emptyOutDir: true,
        // إعدادات مهمة لتحميل الموارد
        rollupOptions: {
            output: {
                assetFileNames: "assets/[name].[ext]",
                entryFileNames: "assets/[name].js",
                chunkFileNames: "assets/[name].js"
            }
        }
    }
});