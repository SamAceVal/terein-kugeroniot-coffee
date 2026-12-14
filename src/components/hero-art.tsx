export function HeroArt() {
  return (
    <svg viewBox="0 0 420 340" role="img" aria-label="A coffee seedling in a nursery bag beside a branch of ripe coffee cherries">
      <defs>
        <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#2b6447" /><stop offset="1" stopColor="#173f2c" /></linearGradient>
        <linearGradient id="lf" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stopColor="#5fae6e" /><stop offset="1" stopColor="#2f7a45" /></linearGradient>
      </defs>
      <rect width="420" height="340" rx="22" fill="url(#sky)" />
      <path d="M0 250 Q110 205 210 240 T420 225 V340 H0Z" fill="#1f4f37" />
      <path d="M0 285 Q140 255 260 280 T420 270 V340 H0Z" fill="#12321f" />
      <ellipse cx="150" cy="300" rx="70" ry="10" fill="#0a1f14" opacity=".6" />
      <path d="M100 210 h100 l-10 90 h-80z" fill="#1b1b1b" /><path d="M100 210 h100 l-3 22 h-94z" fill="#2c2c2c" />
      <rect x="132" y="244" width="36" height="22" rx="3" fill="#fff" />
      <text x="150" y="259" fontSize="9" textAnchor="middle" fill="#173f2c" fontWeight="600">SL28</text>
      <path d="M150 210 C150 170 148 130 152 80" stroke="#6b4a2b" strokeWidth="5" fill="none" />
      <g fill="url(#lf)">
        <path d="M151 170 C120 160 100 140 98 120 C125 125 145 145 151 170Z" /><path d="M151 165 C180 152 200 130 204 110 C175 118 156 140 151 165Z" />
        <path d="M151 130 C126 118 112 100 112 84 C135 92 149 108 151 130Z" /><path d="M151 125 C176 112 188 94 190 78 C166 88 153 104 151 125Z" />
        <path d="M152 84 C140 70 140 55 150 42 C160 55 162 70 152 84Z" />
      </g>
      <path d="M260 60 C300 110 320 170 330 240" stroke="#6b4a2b" strokeWidth="6" fill="none" />
      <g fill="#3d8a52">
        <path d="M290 100 C330 85 360 95 380 115 C345 120 312 115 290 100Z" /><path d="M305 160 C270 150 250 165 238 185 C270 182 292 175 305 160Z" />
        <path d="M320 205 C355 195 380 205 395 225 C365 228 338 222 320 205Z" />
      </g>
      <circle cx="300" cy="125" r="11" fill="#c4122f" /><circle cx="316" cy="132" r="11" fill="#a10e26" /><circle cx="296" cy="142" r="10" fill="#d6283f" /><circle cx="312" cy="150" r="9" fill="#e8a317" />
      <circle cx="318" cy="185" r="11" fill="#c4122f" /><circle cx="333" cy="192" r="10" fill="#8f0c22" /><circle cx="322" cy="202" r="10" fill="#d6283f" />
      <g fill="#fff" opacity=".55"><circle cx="297" cy="121" r="3" /><circle cx="314" cy="181" r="3" /><circle cx="293" cy="139" r="2.5" /></g>
      <text x="300" y="268" fill="#d5e5da" fontSize="13" textAnchor="middle">Ripe cherry, harvest lot</text>
      <text x="150" y="325" fill="#d5e5da" fontSize="13" textAnchor="middle">Nursery seedling, batch tag</text>
    </svg>
  );
}
