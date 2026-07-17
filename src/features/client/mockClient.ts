export async function runMockClientAction<T>(result: T, options: { fail?: boolean; onProgress?: (progress: number) => void } = {}): Promise<T> {
  for (const progress of [20, 45, 72, 100]) {
    await new Promise((resolve) => window.setTimeout(resolve, 180))
    options.onProgress?.(progress)
  }
  if (options.fail) throw new Error('Simulated client action failed')
  return result
}
