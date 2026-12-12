import { defineConfig } from "@playwright/test";

import config from "./playwright.config";
import type { ComponentTestOptions } from "./test/fixtures";

export default defineConfig<ComponentTestOptions>({
  ...config,
  use: { ...config.use, litDevelopment: true },
});
