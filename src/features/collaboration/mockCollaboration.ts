export async function runMockCollaborationAction<T>(result: T, shouldFail = false): Promise<T> {
  await new Promise((resolve) => window.setTimeout(resolve, 600))
  if (shouldFail) throw new Error('Simulated collaboration failure')
  return result
}
