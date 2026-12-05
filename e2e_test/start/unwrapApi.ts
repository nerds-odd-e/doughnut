/** The E2E client runs with `responseStyle: 'data'`, but SDK types describe the `fields` style. */
export function unwrapData<T>(result: unknown): T {
  if (result && typeof result === 'object' && 'data' in result) {
    return (result as { data: T }).data
  }
  return result as T
}
