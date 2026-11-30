import { useEffect, useId, useRef, useState } from 'react'

export function GradientButton({ children, loading = false, loadingText, ...props }) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-brand-gradient text-base font-bold text-white transition hover:brightness-95 disabled:cursor-not-allowed disabled:opacity-70"
      {...props}
    >
      {loading ? loadingText ?? 'Please wait...' : children}
    </button>
  )
}

export function FormAlert({ message, tone = 'error' }) {
  if (!message) return null
  const styles =
    tone === 'error'
      ? 'border-raspberry/30 bg-blush text-raspberry'
      : 'border-spring-green/30 bg-sage text-brand-green'
  return (
    <p
      role={tone === 'error' ? 'alert' : 'status'}
      className={`mb-4 rounded-xl border px-4 py-3 text-sm font-semibold ${styles}`}
    >
      {message}
    </p>
  )
}

export function TextField({ label, error, hint, ...inputProps }) {
  const id = useId()
  return (
    <div className="mt-4 first:mt-0">
      <label htmlFor={id} className="block text-sm font-bold text-neutral-900">
        {label}
      </label>
      <input
        id={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
        className={`mt-1.5 h-11 w-full rounded-xl border bg-white px-4 text-sm font-medium text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-spring-green focus:ring-2 focus:ring-spring-green/30 ${
          error ? 'border-raspberry' : 'border-neutral-300'
        }`}
        {...inputProps}
      />
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-xs font-semibold text-raspberry">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1 text-[11px] font-medium text-neutral-500">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

function EyeIcon({ off }) {
  return (
    <svg
      className="h-5 w-5"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
      {off && <path d="M4 4l16 16" />}
    </svg>
  )
}

export function PasswordField({ label, error, hint, ...inputProps }) {
  const id = useId()
  const [visible, setVisible] = useState(false)
  return (
    <div className="mt-4 first:mt-0">
      <label htmlFor={id} className="block text-sm font-bold text-neutral-900">
        {label}
      </label>
      <div className="relative mt-1.5">
        <input
          id={id}
          type={visible ? 'text' : 'password'}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : hint ? `${id}-hint` : undefined}
          className={`h-11 w-full rounded-xl border bg-white pl-4 pr-12 text-sm font-medium text-neutral-900 outline-none transition placeholder:text-neutral-400 focus:border-spring-green focus:ring-2 focus:ring-spring-green/30 ${
            error ? 'border-raspberry' : 'border-neutral-300'
          }`}
          {...inputProps}
        />
        <button
          type="button"
          onClick={() => setVisible((prev) => !prev)}
          aria-label={visible ? 'Hide password' : 'Show password'}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-neutral-500 transition hover:text-brand-green"
        >
          <EyeIcon off={visible} />
        </button>
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-1 text-xs font-semibold text-raspberry">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-1 text-[11px] font-medium text-neutral-500">
            {hint}
          </p>
        )
      )}
    </div>
  )
}

export function OtpInput({ length = 5, value, onChange, hasError = false, autoFocus = true }) {
  const refs = useRef([])
  const digits = Array.from({ length }, (_, i) => value[i] ?? '')

  useEffect(() => {
    if (autoFocus) refs.current[0]?.focus()
  }, [autoFocus])

  const update = (index, char) => {
    const next = digits.slice()
    next[index] = char
    onChange(next.join(''))
  }

  const handleChange = (index, event) => {
    const char = event.target.value.replace(/\D/g, '').slice(-1)
    update(index, char)
    if (char && index < length - 1) refs.current[index + 1]?.focus()
  }

  const handleKeyDown = (index, event) => {
    if (event.key === 'Backspace' && !digits[index] && index > 0) {
      update(index - 1, '')
      refs.current[index - 1]?.focus()
    }
    if (event.key === 'ArrowLeft' && index > 0) refs.current[index - 1]?.focus()
    if (event.key === 'ArrowRight' && index < length - 1) refs.current[index + 1]?.focus()
  }

  const handlePaste = (event) => {
    const pasted = event.clipboardData.getData('text').replace(/\D/g, '').slice(0, length)
    if (!pasted) return
    event.preventDefault()
    onChange(pasted)
    refs.current[Math.min(pasted.length, length - 1)]?.focus()
  }

  return (
    <div className="flex justify-between gap-2 sm:gap-3" role="group" aria-label="Verification code">
      {digits.map((digit, index) => (
        <input
          key={index}
          ref={(node) => {
            refs.current[index] = node
          }}
          value={digit}
          onChange={(event) => handleChange(index, event)}
          onKeyDown={(event) => handleKeyDown(index, event)}
          onPaste={handlePaste}
          onFocus={(event) => event.target.select()}
          inputMode="numeric"
          autoComplete={index === 0 ? 'one-time-code' : 'off'}
          maxLength={1}
          aria-label={`Digit ${index + 1} of ${length}`}
          aria-invalid={hasError}
          className={`h-12 w-12 rounded-full border bg-white text-center text-lg font-bold text-neutral-900 outline-none transition focus:border-spring-green focus:ring-2 focus:ring-spring-green/30 sm:h-14 sm:w-14 ${
            hasError ? 'border-raspberry' : 'border-neutral-300'
          }`}
        />
      ))}
    </div>
  )
}

export function SuccessBadge() {
  return (
    <span className="mb-4 flex h-9 w-9 items-center justify-center rounded-full bg-[#E8A5AF] text-white">
      <svg
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={3}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <path d="M5 12.5l4.5 4.5L19 7.5" />
      </svg>
    </span>
  )
}

export function GoogleButton({ label, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-neutral-100 text-sm font-semibold text-neutral-800 transition hover:bg-neutral-200"
    >
      <svg className="h-5 w-5" viewBox="0 0 48 48" aria-hidden="true">
        <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
        <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.5 5.8c4.4-4.1 7.1-10.1 7.1-17.5z" />
        <path fill="#FBBC05" d="M10.5 28.7c-.5-1.5-.8-3-.8-4.7s.3-3.2.8-4.7l-7.9-6.1C.9 16.4 0 20.1 0 24s.9 7.6 2.6 10.8l7.9-6.1z" />
        <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.5-5.8c-2.1 1.4-4.9 2.3-8.4 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
      </svg>
      {label}
    </button>
  )
}

export function Divider({ children }) {
  return (
    <div className="my-4 flex items-center gap-3 text-xs font-medium text-neutral-500">
      <span className="h-px flex-1 bg-neutral-300" />
      {children}
      <span className="h-px flex-1 bg-neutral-300" />
    </div>
  )
}