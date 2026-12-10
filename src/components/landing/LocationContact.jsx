import locationBg from '../../assets/location.png'
import iconLocation from '../../assets/icon/lloc.png'
import iconWhatsapp from '../../assets/icon/lwa.png'
import iconInstagram from '../../assets/icon/lig.png'
import { CONTACT } from '../../data/contact'

const whatsappUrl = `https://wa.me/${CONTACT.whatsappNumber}?text=${encodeURIComponent(
  CONTACT.whatsappMessage
)}`

const mapUrl =
  CONTACT.mapEmbedUrl ||
  `https://www.google.com/maps?q=${encodeURIComponent(
    CONTACT.mapQuery
  )}&hl=en&z=17&output=embed`

function ContactItem({ icon, title, children }) {
  return (
    <li className="flex items-start gap-2 sm:gap-4">
      <img
        src={icon}
        alt=""
        className="h-3 w-3 shrink-0 object-contain sm:h-12 sm:w-12"
      />
      <div>
        <h3 className="font-display text-[7px] font-bold italic leading-tight text-white sm:text-xl lg:text-2xl">
          {title}
        </h3>
        <div className="mt-0.5 text-[6px] font-medium leading-tight text-white sm:mt-1 sm:text-base lg:text-lg">
          {children}
        </div>
      </div>
    </li>
  )
}

export default function LocationContact() {
  return (
    <section
      id="contact"
      className="scroll-mt-24 bg-ivory px-4 py-2 sm:px-6 sm:py-6 lg:px-12"
    >
      <div className="relative mx-auto max-w-[1440px] overflow-hidden">
        <img
          src={locationBg}
          alt=""
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-black/55" aria-hidden="true" />

        <div className="relative z-10 px-3 py-3 sm:px-8 sm:py-12 lg:px-16 lg:py-16">
          <div className="text-center">
            <h2 className="font-display text-[20px] font-bold italic leading-tight text-white sm:text-4xl lg:text-5xl">
              Location & Contact by.ficlo
            </h2>
            <p className="mx-auto mt-1 max-w-[290px] text-[8px] font-medium leading-tight text-white sm:mt-4 sm:max-w-2xl sm:text-lg lg:text-xl">
              We’d love to connect with you! Visit our location or send us a
              message to brighten someone’s day.
            </p>
          </div>

          <div className="mt-3 grid grid-cols-2 items-center gap-2 sm:mt-10 sm:grid-cols-1 sm:gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-14">
            <ul className="space-y-2 sm:space-y-6">
              <ContactItem title="Florist Location" icon={iconLocation}>
                <p>{CONTACT.address}</p>
              </ContactItem>

              <ContactItem title="WhatsApp Admin" icon={iconWhatsapp}>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline-offset-4 hover:underline"
                >
                  {CONTACT.whatsappDisplay} ({CONTACT.whatsappName})
                </a>
              </ContactItem>

              <ContactItem title="Social Media" icon={iconInstagram}>
                <a
                  href={CONTACT.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline-offset-4 hover:underline"
                >
                  {CONTACT.instagramHandle} (Instagram)
                </a>
              </ContactItem>
            </ul>

            <div>
              <div className="h-20 overflow-hidden rounded-md bg-white shadow-lg sm:h-80 sm:rounded-2xl lg:h-[340px]">
                <iframe
                  title="Peta lokasi by.Ficlo di Cimanggis, Depok"
                  src={mapUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="h-full w-full border-0"
                />
              </div>
              <a
                href={CONTACT.mapLinkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-flex items-center gap-1 text-[6px] font-semibold text-white underline-offset-4 hover:underline sm:mt-3 sm:gap-2 sm:text-base"
              >
                Open in Google Maps
                <svg
                  className="h-2 w-2 sm:h-4 sm:w-4"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={2.5}
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M7 17L17 7M9 7h8v8"
                  />
                </svg>
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}