declare module "monocart-coverage-reports/util" {
  export const Util: {
    mergeV8Coverage: (entries: { functions: import("./coverage-data").CoverageFunctions }[]) => {
      functions: import("./coverage-data").CoverageFunctions;
    };
  };
}
