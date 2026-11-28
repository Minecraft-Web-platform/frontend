import axios from 'axios';

interface ErrorPayload {
  message?: string | string[];
  error?: string;
}

const formatMessage = (msg: string | string[] | undefined): string | null => {
  if (typeof msg === 'string' && msg.trim()) {
    return msg;
  }
  if (Array.isArray(msg) && msg.length > 0) {
    return msg.filter((item): item is string => typeof item === 'string' && Boolean(item)).join(', ');
  }
  return null;
};

/**
 * Extracts a human-readable error message from an unknown thrown value
 * (Axios responses, standard Error instances, or plain message objects).
 */
export function getErrorMessage(error: unknown, fallback = 'Произошла ошибка'): string {
  if (axios.isAxiosError<ErrorPayload>(error)) {
    const responseMessage =
      formatMessage(error.response?.data?.message) ||
      (typeof error.response?.data?.error === 'string' ? error.response.data.error : null);
    if (responseMessage) return responseMessage;
    if (error.message) return error.message;
  }

  if (error instanceof Error && error.message) {
    return error.message;
  }

  if (typeof error === 'string' && error.trim()) {
    return error;
  }

  if (error && typeof error === 'object' && 'message' in error) {
    const objMsg = formatMessage((error as { message?: string | string[] }).message);
    if (objMsg) return objMsg;
  }

  return fallback;
}
