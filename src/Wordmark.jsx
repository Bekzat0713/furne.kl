// Shared logo geometry for the hero and footer wordmarks.
// Independent paths allow the short stem of the f to clear the caption.
export const WORDMARK_VIEWBOX = '0 0 1266 389'

export function WordmarkGlyphs({ fill }) {
  return <g fill={fill}>
    <path d="M39 338V158H0V105H39C39 14 117-20 211 13L197 71C142 48 121 63 121 105H182L177 158H121V338Z"/>
    <path d="M194 105H279V270C279 312 293 331 321 331C351 331 374 303 374 261V105H455V382H376L373 333C350 377 316 389 282 389C227 389 193 352 193 286Z"/>
    <path d="M472 105H550L554 166C566 126 590 94 637 102L630 181C579 165 554 200 554 245V382H472Z"/>
    <path d="M640 382V105H720L724 162C741 121 773 99 812 99C866 99 894 136 894 198V382H809V220C809 184 796 168 771 168C741 168 723 190 723 227V382Z"/>
    <path fillRule="evenodd" d="M1174 263H987C990 308 1016 334 1050 334C1074 334 1095 322 1117 298L1154 333C1126 370 1092 389 1042 389C957 389 902 331 902 245C902 160 959 98 1040 98C1137 98 1181 170 1174 263ZM988 216H1088C1083 176 1067 154 1040 154C1012 154 994 178 988 216Z"/>
    <circle cx="1214" cy="336" r="51.5"/>
  </g>
}

export function Wordmark() {
  return <svg className="wordmark" viewBox={WORDMARK_VIEWBOX} preserveAspectRatio="none" aria-hidden="true">
    <defs>
      <linearGradient id="burnt" gradientUnits="userSpaceOnUse" x1="0" x2="1220" y1="345" y2="100">
        <stop stopColor="#d74d08" />
        <stop offset="1" stopColor="#b03800" />
      </linearGradient>
    </defs>
    <WordmarkGlyphs fill="url(#burnt)" />
  </svg>
}
