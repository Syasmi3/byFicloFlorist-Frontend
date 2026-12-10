import { useState } from 'react'
import { FAQ_GROUPS } from '../../data/faqs'

const COPY = {
  title: 'Frequently Asked Questions',
  subtitle: 'Have questions about your flowers or ordering process? Find everything you need to know below.',
}

const canHover = () =>
  window.matchMedia('(hover: hover) and (pointer: fine)').matches

function Chevron({ open }) {
  return (
    <svg
      className={`h-2 w-2 shrink-0 text-raspberry transition-transform duration-300 sm:h-5 sm:w-5 ${
        open ? 'rotate-180' : ''
      }`}
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 15l7-7 7 7" />
    </svg>
  )
}

function FaqItem({ item, open, onToggle, onHover }) {
  const buttonId = `faq-button-${item.id}`
  const panelId = `faq-panel-${item.id}`

  return (
    <div className="group" onMouseEnter={onHover}>
      <div
        className={`rounded-2xl border bg-white transition duration-300 ease-out group-hover:-translate-y-1 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 ${
          open
            ? 'border-transparent shadow-lg shadow-raspberry/15'
            : 'border-transparent shadow-sm group-hover:border-raspberry/40 group-hover:shadow-lg group-hover:shadow-raspberry/15'
        }`}
      >
        <h4>
          <button
            type="button"
            id={buttonId}
            aria-expanded={open}
            aria-controls={panelId}
            onClick={onToggle}
            className="flex w-full items-center justify-between gap-1 rounded-xl px-2 py-1 text-left sm:gap-4 sm:rounded-2xl sm:px-6 sm:py-4"
          >
            <span className="font-display text-[5px] font-bold italic leading-tight text-raspberry sm:text-lg lg:text-xl">
              {item.question}
            </span>
            <Chevron open={open} />
          </button>
        </h4>

        <div
          id={panelId}
          role="region"
          aria-labelledby={buttonId}
          className={`grid transition-[grid-template-rows] duration-300 ease-out ${
            open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
          }`}
        >
          <div
            className={`overflow-hidden transition-[visibility] duration-300 ${
              open ? 'visible' : 'invisible'
            }`}
          >
            <p className="px-2 pb-2 text-[7px] font-medium leading-tight text-spring-green sm:px-6 sm:pb-5 sm:text-base lg:text-lg">
              {item.answer}
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function FAQ() {
  const [openId, setOpenId] = useState(null)

  const handleToggle = (id, event) => {
    if (canHover() && event.detail > 0) {
      setOpenId(id)
      return
    }
    setOpenId((current) => (current === id ? null : id))
  }

  const handleHover = (id) => {
    if (canHover()) setOpenId(id)
  }

  return (
    <section
      id="faq"
      className="scroll-mt-24 bg-ivory px-4 py-2 sm:px-6 sm:py-6 lg:px-12"
    >
      <div className="mx-auto max-w-[1440px] bg-blush px-3 py-3 sm:px-8 sm:py-12 lg:px-12 lg:py-16">
        <div className="text-center">
          <h2 className="font-display text-[20px] font-bold italic leading-tight text-raspberry sm:text-5xl">
            {COPY.title}
          </h2>
          <p className="mx-auto mt-1 max-w-[290px] text-[8px] font-medium leading-tight text-brand-green sm:mt-4 sm:max-w-3xl sm:text-xl lg:text-2xl">
            {COPY.subtitle}
          </p>
        </div>

        <div className="mx-auto mt-2 max-w-4xl space-y-2 sm:mt-8 sm:space-y-10 lg:mt-12">
          {FAQ_GROUPS.map((group) => (
            <div key={group.title}>
              <h3 className="text-[7px] font-bold text-brand-green sm:text-2xl">
                {group.title}
              </h3>

              <div className="mt-1 space-y-1 sm:mt-4 sm:space-y-4">
                {group.items.map((item) => (
                  <FaqItem
                    key={item.id}
                    item={item}
                    open={openId === item.id}
                    onToggle={(event) => handleToggle(item.id, event)}
                    onHover={() => handleHover(item.id)}
                  />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}