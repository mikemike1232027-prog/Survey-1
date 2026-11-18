import { site } from '../config/site'

/** Text-based brand mark: a small folded-petal heart + the brand name. */
export default function Logo({ small = false }: { small?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <svg
  width={small ? 25 : 35}
  height={small ? 25 : 35}
  viewBox="0 0 32 32"
  aria-hidden="true"
  className="bg-red-500 rounded-lg p-1"
>
  <defs>
    <linearGradient id="tinder-flame" x1="0" y1="1" x2="1" y2="0">
      <stop offset="0%" stopColor="#FF4B2B" />
      <stop offset="100%" stopColor="#FF6B45" />
    </linearGradient>
  </defs>

  <path
    d="M17.2 2.5c.8 5-1.4 7.1-3.2 9.1-.8-2-2.1-3.6-3.6-4.6C10.7 11.5 5 14.2 5 20.1a11 11 0 0 0 22 0c0-6.4-4.4-12.8-9.8-17.6Z"
    fill="url(#tinder-flame)"
  />

  <path
    d="M17.1 15.4c.2 2.1-1.1 3.2-2.1 4.5-.7-1-1.2-1.6-2-2.1-.2 1.3-1.7 2.5-1.7 4.4a4.7 4.7 0 0 0 9.4 0c0-2.5-1.5-4.8-3.6-6.8Z"
    fill="#FFF1E9"
  />
</svg>
      <span className={`font-display text-red-500 font-semibold text-uppercase tracking-tight text-ink ${small ? 'text-base' : 'text-lg sm:text-xl'}`}>
        {site.brandName}
      </span>
    </span>
  )
}
