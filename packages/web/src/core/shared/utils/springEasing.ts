/** The number of samples taken from a spring before reducing them to stops. */
const SAMPLES = 1000;

/** The maximum number of stops of a generated easing. */
const MAX_STOPS = 32;

/** Generated easings, keyed by spring, duration and visibility threshold. */
const easings = new Map<string, string>();

let linearSupported: boolean | undefined;

/**
 * Determines whether the browser supports the CSS `linear()` easing function.
 * @returns {boolean} Whether `linear()` is supported.
 */
export function supportsLinearEasing(): boolean {
  return (linearSupported ??= typeof CSS !== "undefined" && CSS.supports("transition-timing-function", "linear(0, 1)"));
}

/**
 * Returns the position of a unit-mass spring released from rest toward its target.
 * @param {number} damping The damping ratio.
 * @param {number} stiffness The stiffness.
 * @param {number} time The time, in milliseconds, since release.
 * @returns {number} The position, where 0 is the start and 1 is the target.
 */
export function springStep(damping: number, stiffness: number, time: number): number {
  const t = time / 1000;
  const w = Math.sqrt(stiffness);
  if (damping < 1) {
    const wd = w * Math.sqrt(1 - damping * damping);
    return 1 - Math.exp(-damping * w * t) * (Math.cos(wd * t) + ((damping * w) / wd) * Math.sin(wd * t));
  }
  if (damping === 1) {
    return 1 - (1 + w * t) * Math.exp(-w * t);
  }
  const r = Math.sqrt(damping * damping - 1);
  const r1 = -w * (damping - r);
  const r2 = -w * (damping + r);
  return 1 - (r2 * Math.exp(r1 * t) - r1 * Math.exp(r2 * t)) / (r2 - r1);
}

/**
 * Estimates how long a unit-mass spring released from rest toward its target lasts, the way Compose estimates a
 * `spring()` with a `visibilityThreshold`: an under-damped spring ends when the envelope of its displacement falls to
 * the threshold, any other spring when its displacement does. Like Compose, the result is truncated to whole
 * milliseconds.
 * @param {number} damping The damping ratio.
 * @param {number} stiffness The stiffness, for a unit mass.
 * @param {number} threshold The visibility threshold, as a fraction of the distance to the target.
 * @returns {number} The duration, in milliseconds.
 */
export function springDuration(damping: number, stiffness: number, threshold: number): number {
  if (damping < 1) {
    // The displacement oscillates within e^(-damping * w * t) / sqrt(1 - damping^2).
    return Math.floor(
      (-1000 * Math.log(threshold * Math.sqrt(1 - damping * damping))) / (damping * Math.sqrt(stiffness)),
    );
  }

  // The displacement decreases monotonically, so bisect for the time it reaches the threshold.
  const displaced = (time: number) => 1 - springStep(damping, stiffness, time) > threshold;
  let low = 0;
  let high = 1000;
  while (displaced(high)) high *= 2;
  for (let i = 0; i < 50; i++) {
    const middle = (low + high) / 2;
    if (displaced(middle)) low = middle;
    else high = middle;
  }
  return Math.floor(high);
}

/**
 * Generates a CSS `linear()` easing function that follows the step response of a spring over a duration.
 *
 * Without a visibility threshold, the spring is followed for the whole duration and ends at its target. With one,
 * the spring ends as Compose ends it (see `springDuration`): it jumps to its target and rests there until the end of
 * the duration.
 * @param {number} damping The damping ratio.
 * @param {number} stiffness The stiffness, for a unit mass.
 * @param {number} duration The duration, in milliseconds.
 * @param {number} [visibilityThreshold] The visibility threshold, as a fraction of the distance to the target.
 * @returns {string} The `linear()` easing function.
 */
export function springEasing(
  damping: number,
  stiffness: number,
  duration: number,
  visibilityThreshold?: number,
): string {
  const key = `${damping} ${stiffness} ${duration} ${visibilityThreshold}`;
  let easing = easings.get(key);
  if (easing === undefined) {
    const end =
      visibilityThreshold === undefined
        ? duration
        : Math.min(duration, springDuration(damping, stiffness, visibilityThreshold));
    easing = generateSpringEasing(damping, stiffness, duration, end);
    easings.set(key, easing);
  }
  return easing;
}

/** @private */
function generateSpringEasing(damping: number, stiffness: number, duration: number, end: number): string {
  const values = new Array<number>(SAMPLES + 1);
  for (let i = 0; i <= SAMPLES; i++) {
    values[i] = springStep(damping, stiffness, (i / SAMPLES) * end);
  }

  // A spring cut short jumps to its target where it ends. Otherwise the transition ends at its target, so any residual
  // displacement of the spring becomes a jump at the end.
  const cut = end < duration;
  if (!cut) {
    values[SAMPLES] = 1;
  }

  // Peaks and troughs are always kept, so the overshoot and its timing match the spring.
  const anchors = [0];
  for (let i = 1; i < SAMPLES; i++) {
    const [previous, value, next] = [values[i - 1], values[i], values[i + 1]];
    const extremum = (value >= previous && value > next) || (value <= previous && value < next);
    if (extremum && Math.abs(value - 1) > 1e-4) {
      anchors.push(i);
    }
  }
  anchors.push(SAMPLES);

  // Repeatedly split the segment that deviates most from the samples until the stops are used.
  const stops = new Set(anchors);
  const segments = anchors.slice(1).map((end, i) => measureSegment(values, anchors[i], end));
  while (stops.size < MAX_STOPS && segments.length > 0) {
    let worst = 0;
    for (let i = 1; i < segments.length; i++) {
      if (segments[i].error > segments[worst].error) worst = i;
    }
    const { start, end, index, error } = segments[worst];
    if (error < 1e-5) break;
    stops.add(index);
    segments.splice(worst, 1, measureSegment(values, start, index), measureSegment(values, index, end));
  }

  const scale = (end / duration) * 100;
  const sorted = [...stops].sort((a, b) => a - b);
  const last = sorted.length - 1;
  const parts = sorted.map((index, i) => {
    const value = Number(values[index].toFixed(4)).toString();
    return i === 0 || (i === last && !cut) ? value : `${value} ${Number(((index / SAMPLES) * scale).toFixed(2))}%`;
  });
  if (cut) {
    // Two stops at the same position make the jump.
    parts.push(`1 ${Number(scale.toFixed(2))}%`, "1");
  }
  return `linear(${parts.join(", ")})`;
}

/** @private */
function measureSegment(values: number[], start: number, end: number) {
  let error = 0;
  let index = start;
  for (let i = start + 1; i < end; i++) {
    const interpolated = values[start] + ((values[end] - values[start]) * (i - start)) / (end - start);
    const deviation = Math.abs(values[i] - interpolated);
    if (deviation > error) {
      error = deviation;
      index = i;
    }
  }
  return { start, end, index, error };
}
