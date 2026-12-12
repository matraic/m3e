import { createAllEntryPoint } from "../../rollup.config.js";

const config = createAllEntryPoint({
  config: {
    disableMinification: true,
    resolveConfig: { browser: true, exportConditions: ["development"] },
  },
});

export default {
  ...config,
  output: { ...config.output[0], file: "dist/all.dev.js" },
};
