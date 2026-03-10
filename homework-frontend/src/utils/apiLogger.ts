export type ApiLogLevel = 'info' | 'error';

export class ApiLogger {
  constructor(private enabled: boolean) {}

  logRequest(input: {
    method: string;
    url: string;
    headers?: Record<string, string>;
    body?: unknown;
  }) {
    if (!this.enabled) {
      return;
    }
    // eslint-disable-next-line no-console
    console.log('[API REQUEST]', input.method, input.url, {
      headers: input.headers,
      body: input.body,
    });
  }

  logResponse(input: {
    method: string;
    url: string;
    status: number;
    data?: unknown;
  }) {
    if (!this.enabled) {
      return;
    }
    // eslint-disable-next-line no-console
    console.log(
      '[API RESPONSE]',
      input.method,
      input.url,
      'status:',
      input.status,
      'data:',
      input.data,
    );
  }

  logError(input: {
    method: string;
    url: string;
    status?: number;
    message: string;
  }) {
    if (!this.enabled) {
      return;
    }
    // eslint-disable-next-line no-console
    console.error(
      '[API ERROR]',
      input.method,
      input.url,
      'status:',
      input.status,
      'message:',
      input.message,
    );
  }
}
