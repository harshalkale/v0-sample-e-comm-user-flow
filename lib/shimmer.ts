// Generates a base64 shimmer SVG for next/image placeholder
export function shimmerBase64(w: number, h: number) {
  const svg = `
<svg width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="0%">
      <stop offset="0%" stop-color="#f0ece6" stop-opacity="1">
        <animate attributeName="offset" values="-2;1" dur="1.4s" repeatCount="indefinite"/>
      </stop>
      <stop offset="50%" stop-color="#e8e2d9" stop-opacity="1">
        <animate attributeName="offset" values="-1.5;1.5" dur="1.4s" repeatCount="indefinite"/>
      </stop>
      <stop offset="100%" stop-color="#f0ece6" stop-opacity="1">
        <animate attributeName="offset" values="0;3" dur="1.4s" repeatCount="indefinite"/>
      </stop>
    </linearGradient>
  </defs>
  <rect width="${w}" height="${h}" fill="url(#g)"/>
</svg>`
  return `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`
}
