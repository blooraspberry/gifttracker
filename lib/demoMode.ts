// Demo mode is on unless NEXT_PUBLIC_DEMO_MODE is exactly "false"
// (next.config.ts fills in the default at build time).
export const isDemoMode = process.env.NEXT_PUBLIC_DEMO_MODE !== "false";
