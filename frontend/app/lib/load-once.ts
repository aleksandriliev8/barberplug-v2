/**
 * Shares one request between every component that needs the same public data on a page
 * (for example the footer and the Location page both showing Opening Hours). A failed request
 * is forgotten, so the next call tries again.
 */
export function loadOnce<T>(load: () => Promise<T>) {
  let pending: Promise<T> | null = null;

  const get = (): Promise<T> => {
    if (!pending) {
      pending = load().catch((error: unknown) => {
        pending = null;
        throw error;
      });
    }
    return pending;
  };

  /** Forget the result (tests, or after the Owner saves). */
  get.reset = () => {
    pending = null;
  };

  return get;
}
