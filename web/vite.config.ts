import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

export default defineConfig({
  plugins: [react()],
  // /api로 시작하는 요청은 API 서버로 전달
  server: { proxy: { "/api": "http://localhost:3000" } },
});