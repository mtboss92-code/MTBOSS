/**
 * Next.js instrumentation entry point.
 * Runtime-specific dependencies must live outside this shared module because
 * Next compiles it for both Node.js and Edge.
 */
export async function register() {
  if (process.env.NEXT_RUNTIME === 'nodejs') {
    const { registerPayUInstrumentation } = await import('./instrumentation-node.js');
    await registerPayUInstrumentation();
  }
}
