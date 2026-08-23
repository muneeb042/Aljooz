import 'vitest';
import type { AxeMatchers } from 'vitest-axe/matchers';

/**
 * Teach TypeScript about `toHaveNoViolations`.
 *
 * `vitest-axe/extend-expect` ships its own declaration, but it augments the
 * `Vi` namespace that Vitest 1 used; Vitest 3 resolves matcher types through
 * module augmentation of `vitest` itself. The runtime side is unaffected —
 * `tests/a11y.test.tsx` still calls `expect.extend(matchers)`.
 */
declare module 'vitest' {
  // The type parameter is unused here but has to be declared: it must match
  // the arity of Vitest's own `Assertion` for the augmentation to merge.
  interface Assertion<T = unknown> extends AxeMatchers {}
  interface AsymmetricMatchersContaining extends AxeMatchers {}
}
