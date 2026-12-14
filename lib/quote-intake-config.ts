// Only import from server-side code. Never expose environment variables to clients.
export function intakeEnabled() {
  return process.env.QUOTE_INTAKE_ENABLED === '1' &&
    /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(process.env.QUOTE_SCRIPT_URL || '') &&
    (process.env.QUOTE_SHARED_SECRET || '').length >= 32
}
