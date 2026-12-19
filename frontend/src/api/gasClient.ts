/// <reference types="vite/client" />

import type {
  ApiErrorCode,
  ApiRequestEnvelope,
  ApiResponseEnvelope,
  HealthStatusResponse,
} from '../types/api';
import type { AppMode, SupportedLocale } from '../types/domain';
import { createClientId } from '../utils/formatters';

export interface PublicFrontendConfig {
  gasExecUrl: string;
  configuredMode: AppMode;
  effectiveMode: AppMode;
  authMode: 'email-otp' | 'email-and-sms-otp';
}

export function getPublicFrontendConfig(): PublicFrontendConfig {
  const gasExecUrl = String(import.meta.env.VITE_GAS_EXEC_URL || '').trim();
  const configuredMode: AppMode = import.meta.env.VITE_APP_MODE === 'live' ? 'live' : 'demo';
  const effectiveMode: AppMode = configuredMode === 'live' && gasExecUrl !== '' ? 'live' : 'demo';
  const authMode =
    import.meta.env.VITE_AUTH_MODE === 'email-and-sms-otp' ? 'email-and-sms-otp' : 'email-otp';

  return {
    gasExecUrl,
    configuredMode,
    effectiveMode,
    authMode,
  };
}

export class GasClientError extends Error {
  public readonly code: ApiErrorCode;
  public readonly requestId: string;
  public readonly details?: Record<string, unknown> | null;

  constructor(
    code: ApiErrorCode,
    message: string,
    requestId: string,
    details?: Record<string, unknown> | null
  ) {
    super(message);
    this.name = 'GasClientError';
    this.code = code;
    this.requestId = requestId;
    this.details = details ?? null;
  }
}

export interface GasCallOptions {
  sessionToken?: string;
  idempotencyKey?: string;
  locale?: SupportedLocale;
  timeoutMs?: number;
  overrideExecUrl?: string;
}

export async function callGasEndpoint<TData, TPayload = Record<string, unknown>>(
  action: string,
  payload: TPayload,
  options: GasCallOptions = {}
): Promise<TData> {
  const config = getPublicFrontendConfig();
  const endpointUrl = String(options.overrideExecUrl || config.gasExecUrl || '').trim();
  const requestId = createClientId('REQ');

  if (!endpointUrl) {
    throw new GasClientError(
      'ERR_PROVIDER_FAILED',
      'Live GAS /exec URL is not configured. Running in demonstration mode or set VITE_GAS_EXEC_URL.',
      requestId
    );
  }

  const envelope: ApiRequestEnvelope<TPayload> = {
    action,
    requestId,
    idempotencyKey: options.idempotencyKey,
    sessionToken: options.sessionToken,
    locale: options.locale || 'en-IN',
    payload,
  };

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), options.timeoutMs || 25000);

  try {
    const response = await fetch(endpointUrl, {
      method: 'POST',
      mode: 'cors',
      redirect: 'follow',
      // text/plain avoids CORS OPTIONS preflight which Google Apps Script does not support
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(envelope),
      signal: controller.signal,
    });

    const rawText = await response.text();
    let parsed: ApiResponseEnvelope<TData>;
    try {
      parsed = JSON.parse(rawText) as ApiResponseEnvelope<TData>;
    } catch {
      throw new GasClientError(
        'ERR_PROVIDER_FAILED',
        'GAS /exec returned non-JSON response. Verify Web App access is set to Anyone.',
        requestId
      );
    }

    if (!parsed || typeof parsed.success !== 'boolean') {
      throw new GasClientError('ERR_PROVIDER_FAILED', 'Malformed response envelope from backend.', requestId);
    }

    if (!parsed.success) {
      throw new GasClientError(
        parsed.error?.code || 'ERR_INTERNAL',
        parsed.error?.message || 'Backend rejected the request.',
        parsed.requestId || requestId,
        parsed.error?.details
      );
    }

    return parsed.data as TData;
  } catch (err) {
    if (err instanceof GasClientError) {
      throw err;
    }
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw new GasClientError('ERR_PROVIDER_FAILED', 'Request timed out contacting GAS /exec.', requestId);
    }
    throw new GasClientError(
      'ERR_PROVIDER_FAILED',
      err instanceof Error ? err.message : 'Network failure contacting GAS /exec.',
      requestId
    );
  } finally {
    window.clearTimeout(timer);
  }
}

export async function checkGasHealth(overrideExecUrl?: string): Promise<HealthStatusResponse> {
  const config = getPublicFrontendConfig();
  const base = String(overrideExecUrl || config.gasExecUrl || '').trim();
  const requestId = createClientId('HLT');
  if (!base) {
    throw new GasClientError('ERR_PROVIDER_FAILED', 'GAS /exec URL is not configured.', requestId);
  }
  const sep = base.includes('?') ? '&' : '?';
  const url = `${base}${sep}action=health&requestId=${encodeURIComponent(requestId)}`;
  const resp = await fetch(url, { method: 'GET', mode: 'cors', redirect: 'follow' });
  const parsed = (await resp.json()) as ApiResponseEnvelope<HealthStatusResponse>;
  if (!parsed.success || !parsed.data) {
    throw new GasClientError(
      parsed.error?.code || 'ERR_PROVIDER_FAILED',
      parsed.error?.message || 'Health check failed.',
      requestId
    );
  }
  return parsed.data;
}
