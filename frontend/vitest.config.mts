import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

export default defineConfig({
  plugins: [react()],
  // globals: así Testing Library limpia el DOM entre un test y otro.
  test: { environment: "jsdom", globals: true },
});
