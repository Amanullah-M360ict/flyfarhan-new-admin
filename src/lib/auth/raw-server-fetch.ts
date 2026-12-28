// Preserve the transport across development module reloads; wrapping a prior
// authenticated wrapper would recursively run the auth policy.
const runtime = globalThis as typeof globalThis & {
  __farhanRawFetch?: typeof fetch;
};
export const rawServerFetch = (runtime['__farhanRawFetch'] ||= globalThis.fetch.bind(globalThis));
