export function ArrowIcon({ direction = 'right' }: { direction?: 'right' | 'left' }) {
  return (
    <svg aria-hidden="true" className={`arrow-icon arrow-icon--${direction}`} viewBox="0 0 24 24" fill="none">
      <path d="M4 12H20M14 6L20 12L14 18" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
