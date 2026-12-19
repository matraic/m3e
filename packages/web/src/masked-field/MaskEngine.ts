/** @private */
type MaskToken =
  | { kind: "pattern"; pattern: RegExp; optional: boolean; casing: "upper" | "lower" | undefined }
  | { kind: "literal"; value: string };

/** @private */
type Assignment = string | undefined;

/** @private */
const patterns: Record<string, { pattern: RegExp; optional?: boolean }> = {
  0: { pattern: /^[0-9]$/u },
  9: { pattern: /^[0-9]$/u, optional: true },
  "#": { pattern: /^[0-9+-]$/u, optional: true },
  L: { pattern: /^[A-Za-z]$/u },
  "?": { pattern: /^[A-Za-z]$/u, optional: true },
  A: { pattern: /^[A-Za-z0-9]$/u },
  a: { pattern: /^[A-Za-z0-9]$/u, optional: true },
  "&": { pattern: /^[^\p{Cc}]$/u },
  C: { pattern: /^[^\p{Cc}]$/u, optional: true },
};

/** @private */
function compileMasks(mask: string): MaskToken[][] {
  const alternatives: MaskToken[][] = [[]];
  const characters = Array.from(mask);
  let casing: "upper" | "lower" | undefined;

  for (let index = 0; index < characters.length; index++) {
    const character = characters[index];
    const tokens = alternatives[alternatives.length - 1];

    if (character === "\\") {
      tokens.push({ kind: "literal", value: characters[++index] ?? "\\" });
      continue;
    }

    if (character === "|" && characters[index + 1] === "|") {
      alternatives.push([]);
      casing = undefined;
      index++;
      continue;
    }

    if (character === ">" || character === "<" || character === "|") {
      casing = character === ">" ? "upper" : character === "<" ? "lower" : undefined;
      continue;
    }

    const definition = patterns[character];
    if (definition) {
      tokens.push({
        kind: "pattern",
        pattern: definition.pattern,
        optional: definition.optional ?? false,
        casing,
      });
    } else {
      tokens.push({ kind: "literal", value: character });
    }
  }

  return alternatives;
}

/** @private */
function assignCharacters(tokens: MaskToken[], value: string): Assignment[] {
  const characters = Array.from(value);
  const patternTokens = tokens.filter(
    (token): token is Extract<MaskToken, { kind: "pattern" }> => token.kind === "pattern",
  );
  const assignments: Assignment[] = [];
  const nextRequired = new Array<number>(patternTokens.length + 1);
  nextRequired[patternTokens.length] = patternTokens.length;

  for (let index = patternTokens.length - 1; index >= 0; index--) {
    nextRequired[index] = patternTokens[index].optional ? nextRequired[index + 1] : index;
  }

  let characterIndex = 0;

  // Reserve matching characters for required positions before filling an optional position.
  const canFillRequired = (start: number, inputIndex: number): boolean => {
    for (
      let tokenIndex = nextRequired[start];
      tokenIndex < patternTokens.length;
      tokenIndex = nextRequired[tokenIndex + 1]
    ) {
      const token = patternTokens[tokenIndex];

      while (inputIndex < characters.length) {
        if (token.pattern.test(characters[inputIndex])) break;
        inputIndex++;
      }

      if (inputIndex >= characters.length) return false;
      inputIndex++;
    }

    return true;
  };

  for (let tokenIndex = 0; tokenIndex < patternTokens.length; tokenIndex++) {
    const token = patternTokens[tokenIndex];

    let matchedIndex = -1;

    for (let index = characterIndex; index < characters.length; index++) {
      if (!token.pattern.test(characters[index])) continue;
      if (token.optional && !canFillRequired(tokenIndex + 1, index + 1)) continue;
      matchedIndex = index;
      break;
    }

    if (matchedIndex >= 0) {
      const character = characters[matchedIndex];
      const converted =
        token.casing === "upper"
          ? character.toUpperCase()
          : token.casing === "lower"
            ? character.toLowerCase()
            : character;
      assignments.push(Array.from(converted).length === 1 ? converted : character);
      characterIndex = matchedIndex + 1;
    } else {
      assignments.push(undefined);
      if (!token.optional) {
        for (let remaining = tokenIndex + 1; remaining < patternTokens.length; remaining++) {
          assignments.push(undefined);
        }
        break;
      }
    }
  }

  return assignments;
}

/** @private */
function resolveMask(mask: string, value: string): { tokens: MaskToken[]; assignments: Assignment[] } {
  let best: { tokens: MaskToken[]; assignments: Assignment[] } | undefined;
  let bestLength = -1;
  let bestComplete = false;

  for (const tokens of compileMasks(mask)) {
    const assignments = assignCharacters(tokens, value);
    const length = assignments.filter((character) => typeof character === "string").length;
    let patternIndex = 0;
    const complete = tokens.every((token) => {
      if (token.kind === "literal") return true;
      return typeof assignments[patternIndex++] === "string" || token.optional;
    });
    if (length > bestLength || (length === bestLength && complete && !bestComplete)) {
      best = { tokens, assignments };
      bestLength = length;
      bestComplete = complete;
    }
  }

  if (!best) throw new Error("Unable to resolve the mask.");
  return best;
}

/** @private */
function shouldRenderLiteral(tokens: MaskToken[], assignments: Assignment[], patternIndex: number): boolean {
  let assignedBefore = false;
  let currentPatternIndex = 0;

  for (const token of tokens) {
    if (token.kind !== "pattern") continue;
    if (currentPatternIndex >= patternIndex) break;
    if (!token.optional && assignments[currentPatternIndex] == null) {
      return assignments.slice(patternIndex).some((assignment) => assignment != null);
    }
    if (assignments[currentPatternIndex] != null) assignedBefore = true;
    currentPatternIndex++;
  }

  return patternIndex === 0
    ? assignments.some((assignment) => assignment != null)
    : assignedBefore || assignments.slice(patternIndex).some((assignment) => assignment != null);
}

/** @private */
function formatMask(mask: string, value: string): { value: string; literalPositions: Set<number> } {
  const { tokens, assignments } = resolveMask(mask, value);
  let patternIndex = 0;
  let formatted = "";
  const literalPositions = new Set<number>();

  for (let tokenIndex = 0; tokenIndex < tokens.length; tokenIndex++) {
    const token = tokens[tokenIndex];
    if (token.kind === "pattern") {
      const assignment = assignments[patternIndex];
      formatted += assignment ?? "";
      patternIndex++;
      continue;
    }

    if (shouldRenderLiteral(tokens, assignments, patternIndex)) {
      for (let index = 0; index < token.value.length; index++) literalPositions.add(formatted.length + index);
      formatted += token.value;
    }
  }

  return { value: formatted, literalPositions };
}

/**
 * Formats raw input using the configured mask.
 * @internal
 */
export function formatMaskValue(mask: string, value: string): string {
  return mask ? formatMask(mask, value).value : value;
}

/**
 * Removes characters that do not match their corresponding pattern.
 * @internal
 */
export function unmaskValue(mask: string, value: string): string {
  if (!mask) return value;
  return resolveMask(mask, value).assignments.join("");
}

/**
 * Returns the raw-character offset at a position in the formatted value.
 * @internal
 */
export function getMaskRawOffset(mask: string, value: string, displayOffset: number): number {
  if (!mask) return Math.min(displayOffset, value.length);
  const formatted = formatMask(mask, value);
  let offset = 0;
  for (let index = 0; index < Math.min(displayOffset, formatted.value.length); index++) {
    if (!formatted.literalPositions.has(index)) offset++;
  }
  return offset;
}

/**
 * Applies an edit to a formatted value without treating existing mask literals as input.
 * @internal
 */
export function getMaskEditCandidate(mask: string, value: string, displayValue: string): string {
  if (!mask) return displayValue;

  const previous = formatMask(mask, value);
  let start = 0;
  while (
    start < previous.value.length &&
    start < displayValue.length &&
    previous.value[start] === displayValue[start]
  ) {
    start++;
  }
  let oldEnd = previous.value.length;
  let newEnd = displayValue.length;
  while (oldEnd > start && newEnd > start && previous.value[oldEnd - 1] === displayValue[newEnd - 1]) {
    oldEnd--;
    newEnd--;
  }

  const rawStart = getMaskRawOffset(mask, value, start);
  const rawEnd = getMaskRawOffset(mask, value, oldEnd);
  return value.slice(0, rawStart) + displayValue.slice(start, newEnd) + value.slice(rawEnd);
}

/**
 * Applies an edit using the previous mask for offsets and the next mask for matching.
 * @internal
 */
export function applyMaskEdit(mask: string, value: string, displayValue: string, nextMask = mask): string {
  const candidateValue = getMaskEditCandidate(mask, value, displayValue);
  if (!nextMask) return candidateValue;

  let result = unmaskValue(nextMask, candidateValue);

  // A pasted literal may also match a pattern. Prefer a candidate only if it reproduces the displayed value.
  for (const tokens of compileMasks(nextMask)) {
    const characters = Array.from(displayValue);
    let position = 0;
    let candidate = "";
    for (const token of tokens) {
      if (token.kind === "literal") {
        if (characters[position] === token.value) position++;
      } else {
        while (position < characters.length && !token.pattern.test(characters[position])) position++;
        if (position < characters.length) candidate += characters[position++];
      }
    }
    candidate = unmaskValue(nextMask, candidate);
    if (candidate.length >= result.length && formatMaskValue(nextMask, candidate) === displayValue) {
      result = candidate;
      break;
    }
  }
  return result;
}

/**
 * Returns whether all required pattern positions in a value are filled.
 * @internal
 */
export function isMaskValueComplete(mask: string, value: string): boolean {
  if (!mask) return true;

  const { tokens, assignments } = resolveMask(mask, value);
  let patternIndex = 0;

  for (const token of tokens) {
    if (token.kind !== "pattern") continue;
    if (!token.optional && assignments[patternIndex] == null) return false;
    patternIndex++;
  }

  return true;
}

/**
 * Returns whether a mask has no assigned input characters.
 * @internal
 */
export function isMaskValueEmpty(mask: string, value: string): boolean {
  if (!mask) return !value;
  return !resolveMask(mask, value).assignments.some((character) => typeof character === "string");
}

/**
 * Returns the display caret position for a raw-character offset.
 * @internal
 */
export function getMaskCaretPosition(mask: string, value: string, rawOffset: number): number {
  if (!mask) return Math.max(0, Math.min(rawOffset, value.length));
  if (rawOffset <= 0) return 0;

  const { tokens, assignments } = resolveMask(mask, value);
  let patternIndex = 0;
  let rawCount = 0;
  let displayPosition = 0;
  let reachedOffset = false;

  for (let tokenIndex = 0; tokenIndex < tokens.length; tokenIndex++) {
    const token = tokens[tokenIndex];

    if (token.kind === "literal") {
      if (shouldRenderLiteral(tokens, assignments, patternIndex)) {
        displayPosition += token.value.length;
      }
      continue;
    }

    const character = assignments[patternIndex];
    patternIndex++;
    if (character === undefined) continue;
    if (reachedOffset) break;

    displayPosition += character.length;
    rawCount += character.length;
    if (rawCount >= rawOffset) reachedOffset = true;
  }

  return displayPosition;
}
