/** Falha de rede/CORS: o navegador devolve um TypeError cru, sem status HTTP. */
export class NetworkRequestError extends Error {
  readonly status = 0;

  constructor(
    message = "Não foi possível conectar ao servidor. Tente novamente em instantes."
  ) {
    super(message);
    this.name = "NetworkRequestError";
  }
}

export function isNetworkFailure(error: unknown): boolean {
  if (error instanceof NetworkRequestError) return true;
  if (!(error instanceof TypeError)) return false;
  return /failed to fetch|networkerror|load failed|network request failed/i.test(
    error.message
  );
}

/** Nunca deixa mensagem do navegador (ex.: "Failed to fetch") vazar para a UI. */
export function safeRequestMessage(error: unknown, fallback: string): string {
  if (isNetworkFailure(error)) return fallback;
  if (error instanceof Error) {
    const message = error.message.trim();
    if (message && !/failed to fetch|load failed|networkerror/i.test(message)) {
      return message;
    }
  }
  return fallback;
}

/** Uma única retentativa, apenas em falha de rede; chamadas HTTP normais seguem o fluxo atual. */
export async function withSingleNetworkRetry<T>(
  request: () => Promise<T>,
  wait: (ms: number) => Promise<void> = (ms) =>
    new Promise((resolve) => setTimeout(resolve, ms))
): Promise<T> {
  try {
    return await request();
  } catch (error) {
    if (!isNetworkFailure(error)) throw error;
    await wait(400);
    return await request();
  }
}
