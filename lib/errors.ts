/** An error whose message is safe and useful to show to the person using the app. */
export class UserError extends Error {}

/**
 * Next.js hides the message of anything a server action throws in production, so
 * expected problems have to be returned instead. Everything else still throws.
 */
export async function returnUserErrors<T>(run: () => Promise<T>): Promise<T | { error: string }> {
  try {
    return await run();
  } catch (error) {
    if (error instanceof UserError) return { error: error.message };
    throw error;
  }
}
