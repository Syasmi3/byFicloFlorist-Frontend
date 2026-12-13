export default function InfoCard({ icon, title, description, compact = false }) {
  return (
    <li className="group">
      <div className={`flex h-full flex-col items-center border border-leaf bg-sage text-center transition duration-300 ease-out group-hover:-translate-y-2 group-hover:shadow-lg group-hover:shadow-raspberry/20 motion-reduce:transition-none motion-reduce:group-hover:translate-y-0 ${
        compact
          ? 'rounded-lg px-1.5 py-2 sm:rounded-3xl sm:px-6 sm:py-8'
          : 'rounded-3xl px-6 py-8'
      }`}>
        <img src={icon} alt="" className={`object-contain ${compact ? 'h-3 w-3 sm:h-12 sm:w-12' : 'h-12 w-12'}`} />
        <h3 className={`font-display font-bold italic text-neutral-900 ${
          compact ? 'mt-1 text-[7px] leading-tight sm:mt-4 sm:text-xl' : 'mt-4 text-xl'
        }`}>
          {title}
        </h3>
        <p className={`max-w-xs font-medium text-neutral-900 ${
          compact ? 'mt-1 text-[6px] leading-tight sm:mt-3 sm:text-sm' : 'mt-3 text-sm'
        }`}>
          {description}
        </p>
      </div>
    </li>
  )
}