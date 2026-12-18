export function RecordArt() {
  return (
    <svg
      className="record-art"
      viewBox="0 0 480 240"
      fill="none"
      aria-hidden="true"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <g stroke="currentColor" opacity=".25">
        <ellipse
          cx="235"
          cy="128"
          rx="218"
          ry="60"
          transform="rotate(-9 235 128)"
          strokeDasharray="4 7"
        />
        <ellipse cx="235" cy="128" rx="195" ry="78" transform="rotate(9 235 128)" />
      </g>
      <g stroke="#102d39" strokeWidth="3">
        <g transform="rotate(-9 230 130)">
          <rect x="124" y="28" width="228" height="164" rx="17" fill="#67d8bd" />
          <rect x="135" y="40" width="206" height="139" rx="9" fill="#f4fafa" />
          <rect x="184" y="15" width="105" height="28" rx="9" fill="#315d6a" />
          <path d="M218 29h37" stroke="white" strokeWidth="5" />
          <path d="M172 67v26m-13-13h26" stroke="#008073" strokeWidth="9" />
          <path
            d="M207 73h92m-92 14h63m-111 26h109m-109 18h127m-127 18h72"
            stroke="#8badb6"
            strokeWidth="7"
          />
        </g>
        <g transform="rotate(9 338 153)">
          <rect x="256" y="100" width="158" height="104" rx="15" fill="#89cafa" />
          <rect x="268" y="112" width="134" height="68" rx="9" fill="#203e52" />
          <path
            className="record-wave"
            pathLength="1"
            d="M277 150h23l10-19 16 36 14-44 12 27h40"
            stroke="#72e4c2"
            strokeWidth="4"
          />
          <path d="M327 192h18" strokeWidth="5" />
        </g>
        <g transform="translate(88 97) rotate(42)">
          <rect width="24" height="103" rx="6" fill="#ffc877" />
          <path d="M0 16h24M0 87h24M0 103l12 24 12-24Z" fill="#f4fafa" />
          <path d="M12 126v-9M9 26v50" />
        </g>
        <circle cx="384" cy="45" r="24" fill="#ff9083" />
        <path d="m373 45 8 8 14-16" strokeWidth="5" />
      </g>
      <g stroke="currentColor" strokeWidth="3">
        <path d="M71 59h18m-9-9v18m355 43h12m-6-6v12" />
        <circle cx="185" cy="223" r="5" />
      </g>
    </svg>
  )
}
