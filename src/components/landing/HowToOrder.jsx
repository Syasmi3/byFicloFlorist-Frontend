import iconPromise from '../../assets/iconpromise.png'
import pattern2 from '../../assets/pattern2.png'
import FlowerDecor from '../ui/FlowerDecor'
import InfoCard from '../ui/InfoCard'

const COPY = {
  title: 'How To Order',
  subtitle: 'Ordering your dream bouquet is quick and easy! Just follow these simple steps to place your order.',
}

const STEPS = [
  {
    title: 'Choose a Floral Design',
    description: 'Pick your favorite design or share a custom idea.',
  },
  {
    title: 'Fill in the Order Form',
    description: 'Add recipient details, delivery date, and your card message.',
  },
  {
    title: 'Pay via BCA Transfer',
    description: 'Follow the transfer instructions and submit your payment proof.',
  },
  {
    title: 'Flower Delivery',
    description: 'We will deliver your bouquet safely and on time.',
  },
]

const FLOWERS = [
  { left: '8%', top: '4%', width: 270, rotate: -8 },
  { left: '56%', top: '4%', width: 270, rotate: 10 },
  { left: '29%', top: '-19%', width: 240, rotate: 6 },
  { left: '77%', top: '-19%', width: 240, rotate: -10 },
  { left: '37%', top: '35%', width: 230, rotate: 12 },
  { left: '80%', top: '31%', width: 260, rotate: -6 },
  { left: '9%', top: '67%', width: 250, rotate: 8 },
  { left: '55%', top: '62%', width: 260, rotate: -12 },
].map((flower) => ({ ...flower, src: pattern2, opacity: 0.3 }))

export default function HowToOrder() {

  return (
    <section
      id="how-to-order"
      className="relative scroll-mt-24 overflow-hidden bg-ivory px-4 py-2 sm:px-6 sm:py-16 lg:px-12 lg:py-20"
    >
      <FlowerDecor items={FLOWERS} />

      <div className="relative z-10 mx-auto max-w-[1440px]">
        <div className="text-center">
          <h2 className="font-display text-[21px] font-bold italic leading-tight text-raspberry sm:text-5xl">
            {COPY.title}
          </h2>
          <p className="mx-auto mt-1 max-w-[290px] text-[8px] font-medium leading-tight text-brand-green sm:mt-4 sm:max-w-3xl sm:text-xl lg:text-2xl">
            {COPY.subtitle}
          </p>
        </div>

        <ul className="mt-3 grid grid-cols-4 gap-1.5 sm:mt-10 sm:grid-cols-2 sm:gap-6 lg:mt-14 lg:grid-cols-4 lg:gap-8">
          {STEPS.map((step) => (
            <InfoCard
              key={step.title}
              icon={iconPromise}
              title={step.title}
              description={step.description}
              compact
            />
          ))}
        </ul>
      </div>
    </section>
  )
}