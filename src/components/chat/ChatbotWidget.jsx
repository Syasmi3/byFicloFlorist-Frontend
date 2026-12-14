import { Fragment, useEffect, useRef, useState } from 'react'
import { sendChatMessage } from '../../services/chatService'

const WELCOME_MESSAGE =
  'Halo! Selamat datang di by.Ficlo. Ada yang bisa kami bantu?'
const FAILURE_MESSAGE =
  'Maaf, pesan belum terkirim. Silakan coba lagi sebentar lagi.'

function renderInlineMarkdown(text, keyPrefix) {
  return text.split(/(\*\*.+?\*\*)/g).map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={`${keyPrefix}-${index}`}>{part.slice(2, -2)}</strong>
    }
    return part
  })
}

function renderBotMessage(text) {
  const content = []
  let listItems = []
  let listStartIndex = 0

  const flushList = () => {
    if (listItems.length === 0) return
    content.push(
      <ul
        key={`list-${listStartIndex}`}
        className="my-1 list-disc space-y-0.5 pl-5"
      >
        {listItems.map(({ text: itemText, index }) => (
          <li key={index}>{renderInlineMarkdown(itemText, `list-${index}`)}</li>
        ))}
      </ul>
    )
    listItems = []
  }

  const lines = text.split('\n')
  lines.forEach((line, index) => {
    const listItem = line.match(/^\s*-\s+(.*)$/)
    if (listItem) {
      if (listItems.length === 0) listStartIndex = index
      listItems.push({ text: listItem[1], index })
      return
    }

    flushList()
    content.push(
      <Fragment key={`line-${index}`}>
        {renderInlineMarkdown(line, `line-${index}`)}
        {index < lines.length - 1 && <br />}
      </Fragment>
    )
  })
  flushList()

  return content
}

function isSafeWhatsappUrl(value) {
  if (typeof value !== 'string') return false
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

export default function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState([
    { id: 0, sender: 'bot', text: WELCOME_MESSAGE },
  ])
  const [quickReplies, setQuickReplies] = useState([])
  const [sessionId, setSessionId] = useState('')
  const [whatsappUrl, setWhatsappUrl] = useState('')
  const [waiting, setWaiting] = useState(false)
  const messageListRef = useRef(null)
  const nextMessageId = useRef(1)

  useEffect(() => {
    if (isOpen && messageListRef.current) {
      messageListRef.current.scrollTop = messageListRef.current.scrollHeight
    }
  }, [isOpen, messages, waiting])

  async function send(text) {
    const trimmed = text.trim()
    if (!trimmed || trimmed.length > 500 || waiting) return

    setMessages((current) => [
      ...current,
      { id: nextMessageId.current++, sender: 'user', text: trimmed },
    ])
    setMessage('')
    setQuickReplies([])
    setWhatsappUrl('')
    setWaiting(true)

    try {
      const result = await sendChatMessage(trimmed, sessionId)
      setSessionId(
        typeof result.sessionId === 'string' ? result.sessionId : sessionId
      )
      setMessages((current) => [
        ...current,
        {
          id: nextMessageId.current++,
          sender: 'bot',
          text:
            typeof result.reply === 'string' && result.reply.trim()
              ? result.reply
              : FAILURE_MESSAGE,
        },
      ])
      setQuickReplies(
        Array.isArray(result.quickReplies)
          ? result.quickReplies.filter(
              (reply) => typeof reply === 'string' && reply.trim()
            )
          : []
      )
      setWhatsappUrl(
        isSafeWhatsappUrl(result.whatsappUrl) ? result.whatsappUrl : ''
      )
    } catch {
      setMessages((current) => [
        ...current,
        { id: nextMessageId.current++, sender: 'bot', text: FAILURE_MESSAGE },
      ])
    } finally {
      setWaiting(false)
    }
  }

  function handleSubmit(event) {
    event.preventDefault()
    send(message)
  }

  return (
    <div className="fixed bottom-4 right-4 z-[60] sm:bottom-6 sm:right-6">
      {isOpen && (
        <section
          aria-label="Chatbot by.Ficlo"
          className="mb-3 flex h-[min(560px,calc(100dvh-6rem))] w-[min(360px,calc(100vw-2rem))] flex-col overflow-hidden rounded-2xl border border-[#ede6d6] bg-white shadow-xl"
        >
          <header className="flex items-center justify-between bg-brand-gradient px-4 py-3 text-white">
            <div>
              <h2 className="font-display text-lg font-bold italic">
                Chat by.Ficlo
              </h2>
              <p className="text-xs text-white/85">Kami siap membantu</p>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Tutup chat"
              className="rounded-full p-2 text-white transition hover:bg-white/15"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path strokeLinecap="round" d="m6 6 12 12M18 6 6 18" />
              </svg>
            </button>
          </header>

          <div
            ref={messageListRef}
            aria-live="polite"
            className="flex-1 space-y-3 overflow-y-auto bg-ivory/50 p-3"
          >
            {messages.map((item) => (
              <div
                key={item.id}
                className={`flex ${item.sender === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] whitespace-pre-wrap break-words rounded-2xl px-3 py-2 text-sm leading-5 ${
                    item.sender === 'user'
                      ? 'rounded-br-sm bg-brand-green text-white'
                      : 'rounded-bl-sm border border-[#ede6d6] bg-white text-neutral-800'
                  }`}
                >
                  {item.sender === 'bot'
                    ? renderBotMessage(item.text)
                    : item.text}
                </div>
              </div>
            ))}

            {waiting && (
              <p
                role="status"
                className="w-fit rounded-2xl rounded-bl-sm border border-[#ede6d6] bg-white px-3 py-2 text-sm text-neutral-500"
              >
                Mengetik...
              </p>
            )}

            {quickReplies.length > 0 && !waiting && (
              <div className="flex flex-wrap gap-2 pt-1">
                {quickReplies.map((reply, index) => (
                  <button
                    key={`${reply}-${index}`}
                    type="button"
                    disabled={waiting}
                    onClick={() => send(reply)}
                    className="rounded-full border border-spring-green px-3 py-1.5 text-left text-xs font-semibold text-brand-green transition hover:bg-sage disabled:opacity-50"
                  >
                    {reply}
                  </button>
                ))}
              </div>
            )}

            {whatsappUrl && (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex rounded-full bg-spring-green px-3 py-2 text-xs font-semibold text-white transition hover:brightness-95"
              >
                Hubungi Admin
              </a>
            )}
          </div>

          <form onSubmit={handleSubmit} className="flex items-center gap-2 border-t border-[#ede6d6] bg-white p-3">
            <label className="sr-only" htmlFor="chat-message">
              Tulis pesan
            </label>
            <input
              id="chat-message"
              type="text"
              value={message}
              maxLength={500}
              onChange={(event) => setMessage(event.target.value)}
              placeholder="Tulis pesan..."
              className="h-10 min-w-0 flex-1 rounded-xl border border-neutral-300 px-3 text-sm text-neutral-900 outline-none placeholder:text-neutral-400 focus:border-spring-green focus:ring-2 focus:ring-spring-green/30"
            />
            <button
              type="submit"
              disabled={waiting || !message.trim()}
              aria-label="Kirim pesan"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-brand-gradient text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <svg
                className="h-5 w-5"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <path strokeLinecap="round" strokeLinejoin="round" d="m22 2-7 20-4-9-9-4 20-7ZM22 2 11 13" />
              </svg>
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-label={isOpen ? 'Tutup chat' : 'Buka chat'}
        aria-expanded={isOpen}
        className="ml-auto flex h-14 w-14 items-center justify-center rounded-full bg-brand-gradient text-white shadow-lg transition hover:brightness-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-spring-green"
      >
        {isOpen ? (
          <svg
            className="h-6 w-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path strokeLinecap="round" d="m6 6 12 12M18 6 6 18" />
          </svg>
        ) : (
          <svg
            className="h-6 w-6"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-4-.98L3 21l1.98-5.5a8.4 8.4 0 0 1-.98-4A8.5 8.5 0 0 1 12.5 3h.5a8.5 8.5 0 0 1 8 8v.5Z" />
          </svg>
        )}
      </button>
    </div>
  )
}
