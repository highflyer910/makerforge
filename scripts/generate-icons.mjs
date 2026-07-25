// One-off PWA icon generator. Renders the MakerForge "sparkle" mark (the same
// glyph used in-app) onto the brand gradient and rasterizes to PNG.
//
//   node scripts/generate-icons.mjs
//
import sharp from 'sharp'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const OUT = join(__dirname, '..', 'public')

const ACCENT = '#FF8FA3'
const ACCENT_DARK = '#E85D75'

// Lucide "Sparkles" (24x24): big star filled, small accents stroked.
const SPARKLE = `
  <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.582a.5.5 0 0 1 0 .962L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" fill="#fff"/>
  <path d="M20 3v4M22 5h-4M4 17v2M5 18H3" stroke="#fff" stroke-width="2" stroke-linecap="round" fill="none"/>
`

function svg(size, { glyphFraction, radius }) {
  const k = (size * glyphFraction) / 24
  const t = size / 2 - k * 12
  return `<svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="${ACCENT}"/>
        <stop offset="1" stop-color="${ACCENT_DARK}"/>
      </linearGradient>
    </defs>
    <rect width="${size}" height="${size}" rx="${radius}" fill="url(#g)"/>
    <g transform="translate(${t} ${t}) scale(${k})">${SPARKLE}</g>
  </svg>`
}

const targets = [
  // Regular "any" icons — rounded square.
  { file: 'pwa-192x192.png', size: 192, glyphFraction: 0.6, radiusFraction: 0.22 },
  { file: 'pwa-512x512.png', size: 512, glyphFraction: 0.6, radiusFraction: 0.22 },
  // Maskable — full bleed, glyph inside the ~80% safe zone (the OS masks corners).
  { file: 'pwa-maskable-512x512.png', size: 512, glyphFraction: 0.5, radiusFraction: 0 },
  // iOS home screen — full bleed (iOS applies its own squircle mask).
  { file: 'apple-touch-icon.png', size: 180, glyphFraction: 0.55, radiusFraction: 0 },
]

for (const t of targets) {
  const markup = svg(t.size, { glyphFraction: t.glyphFraction, radius: t.size * t.radiusFraction })
  await sharp(Buffer.from(markup)).png().toFile(join(OUT, t.file))
  console.log('wrote', t.file)
}
