import api, { toApiError } from './api'

export async function sendChatMessage(message, sessionId = '') {
  try {
    const body = {
      message,
      ...(typeof sessionId === 'string' && sessionId.trim()
        ? { sessionId: sessionId.trim() }
        : {}),
    }
    const { data: response } = await api.post('/chat/message', body)
    const data = response?.data ?? response
    return {
      reply: data?.reply,
      sessionId: data?.sessionId,
      quickReplies: data?.quickReplies,
      whatsappUrl: data?.whatsappUrl,
    }
  } catch (error) {
    throw toApiError(error)
  }
}
