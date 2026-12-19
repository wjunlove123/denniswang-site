export function getNextTrapFocusTarget<T>(
  focusables: readonly T[],
  active: T | null,
  shiftKey: boolean,
): T | null {
  if (!focusables.length) return null;

  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const index = active !== null ? focusables.indexOf(active) : -1;

  if (index === -1) {
    return shiftKey ? last : first;
  }

  if (shiftKey && index === 0) {
    return last;
  }

  if (!shiftKey && index === focusables.length - 1) {
    return first;
  }

  return null;
}
