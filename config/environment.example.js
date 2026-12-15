/**
 * HIREME — Environment Configuration Template
 *
 * SECURITY NOTICE:
 * 1. Copy this file to `config/environment.js` (which is git-ignored) for local reference,
 *    or set the corresponding `VITE_*` variables in GitHub Actions Repository Variables.
 * 2. NEVER commit real secrets, webhook keys, OTP salts, or private spreadsheet/folder IDs
 *    into this file or any frontend bundle.
 * 3. Authentication uses server-verified OTP (`email-otp` via Google Apps Script MailApp
 *    by default) — no `GOOGLE_CLIENT_ID` is required.
 */

export const PUBLIC_ENVIRONMENT_TEMPLATE = {
  appName: 'HIREME',
  tagline: 'Your Time. Your Skills. Your Earning Opportunities.',
  appMode: 'demo', // 'demo' | 'live' (enable 'live' only after GAS /exec PoC passes)
  apiVersion: 'v1',

  // Public Google Apps Script Web App /exec endpoint (safe to expose only when backend enforces auth/RBAC)
  gasExecUrl: 'https://script.google.com/macros/s/REPLACE_WITH_DEPLOYMENT_ID/exec',

  // Authentication mode: OTP-based (avoids Google OAuth Client ID)
  authMode: 'email-otp', // 'email-otp' | 'email-and-sms-otp'
  otpPolicy: {
    length: 6,
    expiryMinutes: 10,
    resendCooldownSeconds: 60,
    maxVerifyAttempts: 5,
  },

  // India-wide marketplace defaults
  country: 'IN',
  currency: 'INR',
  timezone: 'Asia/Kolkata',
  minimumWorkerAge: 18,
  defaultLocale: 'en-IN',
  supportedLocales: ['en-IN', 'hi-IN', 'bn-IN'],

  // Controlled launch geography (digital = pan-India; physical = phased city activation)
  launchStrategy: {
    digitalTrackScope: 'ALL_INDIA',
    initialPhysicalPilotCity: 'Kolkata',
    candidateExpansionCities: ['Bengaluru', 'Pune'],
  },
};

/**
 * BACKEND-ONLY SCRIPT PROPERTIES CHECKLIST (DO NOT PUT VALUES HERE)
 *
 * Configure these key names strictly inside:
 * Google Apps Script -> Project Settings -> Script Properties
 *
 * Required keys for backend/src/Core.gs & Security.gs:
 * - HIREME_SPREADSHEET_ID       : Google Sheets primary database file ID
 * - HIREME_DRIVE_ROOT_FOLDER_ID : Root Drive folder containing PUBLIC/, PRIVATE/, TRANSACTIONS/, SYSTEM/
 * - HIREME_SESSION_HMAC_SECRET  : High-entropy secret for signing/verifying server sessions
 * - HIREME_OTP_PEPPER           : Secret pepper combined with per-OTP salt for SHA-256 OTP hashing
 * - HIREME_ALLOWED_ORIGINS      : Comma-separated allowed GitHub Pages origin URLs
 * - HIREME_PAYMENT_PROVIDER     : Selected authorized Indian marketplace payment provider identifier
 * - HIREME_PAYMENT_KEY_ID       : Provider API key (server-side only)
 * - HIREME_PAYMENT_KEY_SECRET   : Provider API secret (server-side only)
 * - HIREME_WEBHOOK_SECRET       : Signed webhook verification secret
 * - HIREME_SMS_PROVIDER_URL     : Optional external SMS gateway endpoint (leave blank if Email-OTP only)
 * - HIREME_SMS_PROVIDER_KEY     : Optional external SMS API key (leave blank if Email-OTP only)
 * - HIREME_DEFAULT_COMMISSION_PCT: Default marketplace commission rate (e.g., "10")
 */
export const REQUIRED_GAS_SCRIPT_PROPERTY_KEYS = [
  'HIREME_SPREADSHEET_ID',
  'HIREME_DRIVE_ROOT_FOLDER_ID',
  'HIREME_SESSION_HMAC_SECRET',
  'HIREME_OTP_PEPPER',
  'HIREME_ALLOWED_ORIGINS',
  'HIREME_PAYMENT_PROVIDER',
  'HIREME_PAYMENT_KEY_ID',
  'HIREME_PAYMENT_KEY_SECRET',
  'HIREME_WEBHOOK_SECRET',
  'HIREME_SMS_PROVIDER_URL',
  'HIREME_SMS_PROVIDER_KEY',
  'HIREME_DEFAULT_COMMISSION_PCT',
];
