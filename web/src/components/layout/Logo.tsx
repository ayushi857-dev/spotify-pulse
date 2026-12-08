export function PulseMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label="Spotify Pulse logo">
      <rect width="64" height="64" rx="16" fill="#1ed760" />
      <g fill="#0a0b0b">
        <rect x="11" y="26" width="6" height="12" rx="3" />
        <rect x="21" y="16" width="6" height="32" rx="3" />
        <rect x="31" y="8" width="6" height="48" rx="3" />
        <rect x="41" y="20" width="6" height="24" rx="3" />
        <rect x="51" y="28" width="4" height="8" rx="2" />
      </g>
    </svg>
  )
}
