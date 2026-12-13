import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";
var stdin_default = defineConfig({
  plugins: [react()],
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.js"],
    include: ["src/**/*.test.{js,jsx}"]
  }
});
export {
  stdin_default as default
};
