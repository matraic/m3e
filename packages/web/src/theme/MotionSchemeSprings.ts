import type { MotionScheme } from "./MotionScheme";

/** A spring of a motion scheme. */
export interface MotionSchemeSpring {
  /** The damping ratio. */
  readonly damping: number;

  /** The stiffness, for a unit mass. */
  readonly stiffness: number;

  /** The duration, in milliseconds, of the equivalent CSS transition. */
  readonly duration: number;
}

/**
 * The springs of each motion scheme, keyed by `--md-sys-motion-spring-*` token name. Damping ratio and stiffness are
 * those of Compose Material 3 (`StandardMotionTokens`, `ExpressiveMotionTokens`); durations are those of the
 * "Web: Convert springs to curves" table of the Material 3 motion specs.
 */
export const MotionSchemeSprings: Readonly<Record<MotionScheme, Readonly<Record<string, MotionSchemeSpring>>>> = {
  standard: {
    "fast-spatial": { damping: 0.9, stiffness: 1400, duration: 350 },
    "default-spatial": { damping: 0.9, stiffness: 700, duration: 500 },
    "slow-spatial": { damping: 0.9, stiffness: 300, duration: 750 },
    "fast-effects": { damping: 1, stiffness: 3800, duration: 150 },
    "default-effects": { damping: 1, stiffness: 1600, duration: 200 },
    "slow-effects": { damping: 1, stiffness: 800, duration: 300 },
  },
  expressive: {
    "fast-spatial": { damping: 0.6, stiffness: 800, duration: 350 },
    "default-spatial": { damping: 0.8, stiffness: 380, duration: 500 },
    "slow-spatial": { damping: 0.8, stiffness: 200, duration: 650 },
    "fast-effects": { damping: 1, stiffness: 3800, duration: 150 },
    "default-effects": { damping: 1, stiffness: 1600, duration: 200 },
    "slow-effects": { damping: 1, stiffness: 800, duration: 300 },
  },
};
