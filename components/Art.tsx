export function MarkLogo() {
  return (
    <svg width="35" height="29" viewBox="0 0 39 31" aria-hidden="true" fill="none">
      <g
        transform="rotate(-8 19 16)"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinejoin="round"
      >
        <rect x="2.5" y="4.6" width="33" height="22.6" rx="2" fill="#f6d58a" />
        <path d="M3 26 16 15m19 11L22 15M3 6l16 12L35 6" fill="#fcdf99" />
        <circle cx="19" cy="17" r="5" fill="#b73723" stroke="none" />
        <circle cx="19" cy="17" r="1.5" fill="white" stroke="none" />
      </g>
    </svg>
  )
}
export function Arrow({ bend = false }: { bend?: boolean }) {
  return (
    <svg
      width="22"
      height="22"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.85"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      aria-hidden="true"
    >
      {bend ? (
        <path d="M19 18v-5a5 5 0 0 0-5-5H4m5 5L4 8l5-5" />
      ) : (
        <path d="M4 12h16m-6-6 6 6-6 6" />
      )}
    </svg>
  )
}
export function Phone() {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      fill="none"
      aria-hidden="true"
    >
      <path d="M8 3H4Q1.5 3.3 3 9q3 9 12 12 6 2 6-1V16l-5-2-2 2a17 17 0 0 1-6-6l2-2Z" />
    </svg>
  )
}
export function Clip() {
  return (
    <svg className="clip" aria-hidden="true" width="36" height="86" viewBox="0 0 36 86" fill="none">
      <path
        d="M6 55V16Q6 4 17 4t11 12v52q0 13-9 13t-9-13V19q0-6 5-6t5 6v44"
        stroke="#635442"
        strokeWidth="4"
        strokeLinecap="round"
      />
      <path
        d="M5 55V16Q5 3.5 17 3.5t10 12v52Q27 80 19 80t-10-12.5V19q0-6 5-6t5 6v44"
        stroke="#c1b598"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  )
}
export function Scissors() {
  return (
    <svg
      className="scissors"
      width="36"
      height="30"
      viewBox="0 0 40 32"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.6"
      strokeLinejoin="round"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <circle cx="7" cy="7" r="5" />
      <circle cx="7" cy="25" r="5" />
      <path d="M12 9 36 26q-5 1-17-9M12 23 36 6q-2 0-14 7" />
      <circle cx="19" cy="16" r="2" fill="currentColor" />
    </svg>
  )
}
/** Offset-printed city: a shop, an office bridge, and a small factory. */
export function Skyline() {
  const flats = [
    { x: 10, y: 53, w: 44, n: 3 },
    { x: 57, y: 21, w: 56, n: 5 },
    { x: 123, y: 41, w: 40, n: 4 },
    { x: 163, y: 9, w: 32, n: 6 },
    { x: 198, y: 26, w: 54, n: 5 },
    { x: 260, y: 59, w: 35, n: 3 },
    { x: 292, y: 47, w: 30, n: 3 },
  ]
  return (
    <svg
      viewBox="0 0 440 125"
      preserveAspectRatio="xMinYMax meet"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.3"
      className="sky"
      aria-hidden="true"
    >
      {flats.map(({ x, y, w, n }) => (
        <g key={x}>
          <path d={'M' + x + ' 113V' + y + 'h' + w + 'V113'} />
          <path
            d={
              'M' + (x + w - 9) + ' ' + y + 'v' + (113 - y) + 'm-11 -' + (113 - y) + 'v' + (113 - y)
            }
          />
          {Array.from({ length: n }, (_, i) => (
            <g key={i}>
              <path d={'M' + (x + 4) + ' ' + (y + 8 + i * 12) + 'h' + (w - 9)} />
              <path strokeWidth="3" d={'M' + (x + 4) + ' ' + (y + 12 + i * 12) + 'h' + w / 4} />
            </g>
          ))}
        </g>
      ))}
      <path d="M62 21v-5h42v5m63-12V3h20v6M223 26V11m-4 8h9m88 93V79l33-18v16l33-16v16l33-16v51m-69-51 1-34h9l2 45m34-1 1-48h8l2 44M5 114h430M3 119h430" />
      <path d="M315 84h100v4H315m0 15h100M369 114V94h20v20m-42-81h9m37-5h9" strokeWidth="2" />
      {Array.from({ length: 11 }, (_, i) => (
        <path key={i} d={'M' + (320 + 9 * i) + ' 94h6'} strokeWidth="5" />
      ))}
      <path d="M18 44q9-5 16 0M38 32q5-2 10 0m216 9q7-6 14 0 2-7 11-2m-188 74V97h11v16M130 17l8-5 7 5m-7-5q2-6 6-6" />
    </svg>
  )
}
export function Wax() {
  return (
    <svg
      className="seal"
      viewBox="0 0 100 100"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
    >
      <circle cx="50" cy="50" r="45" strokeWidth="2.7" strokeDasharray="135 1 70 2 60 1" />
      <circle cx="50" cy="50" r="40" strokeWidth="1.1" strokeDasharray="55 2 15 2 90 1" />
      <path d="M11 36h78M11 63h78M20 67h60" strokeWidth="1.8" />
      <g textAnchor="middle" fill="currentColor" stroke="none" fontWeight="850">
        <text x="50" y="29" fontSize="11" letterSpacing="2">
          첫 통화
        </text>
        <text x="50" y="56" fontSize="19" letterSpacing="1">
          준비용
        </text>
        <text x="50" y="80" fontSize="10" letterSpacing="2">
          개인용
        </text>
      </g>
    </svg>
  )
}
export function Pencil() {
  return (
    <svg viewBox="0 0 438 28" className="pencil" aria-hidden="true">
      <defs>
        <linearGradient id="wood" x2="0" y2="1">
          <stop stopColor="#a6835b" />
          <stop offset=".42" stopColor="#efd1a1" />
          <stop offset="1" stopColor="#9f7855" />
        </linearGradient>
      </defs>
      <path d="M1 14 52 1l6 26Z" fill="url(#wood)" />
      <path d="M0 14 15 10l2 4-2 4Z" fill="#29251f" />
      <path d="M50 1h377q9 0 9 9v9q0 8-9 8H52q-12-4-7-9-5-5-1-9 1-7 6-8" fill="#902e1d" />
      <path d="M50 1h357v7H44q0-5 6-7Z" fill="#de6947" />
      <path d="M44 9h363v9H45q-6-4-1-9Z" fill="#b33723" />
      <path d="M402 1h18v26h-18z" fill="#cca965" />
      <path d="M402 6h18v5h-18z" fill="#f5e1a9" />
      <path d="M407 1v26m9-26v26" stroke="#735330" />
      <path d="M51 26h351" stroke="#712617" strokeWidth="2" />
    </svg>
  )
}
