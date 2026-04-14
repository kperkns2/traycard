/**
 * Shareable link encoding.
 * Photos are stripped before encoding — they're too large for a URL.
 * Data is JSON → UTF-8 bytes → compressed (CompressionStream) → base64 → URL hash.
 * Falls back to uncompressed base64 if CompressionStream isn't available.
 */

function stripPhotos(residents) {
  return residents.map(({ photo: _, ...r }) => r)
}

async function compress(str) {
  if (typeof CompressionStream === 'undefined') return btoa(unescape(encodeURIComponent(str)))
  const stream = new CompressionStream('gzip')
  const writer = stream.writable.getWriter()
  const encoder = new TextEncoder()
  writer.write(encoder.encode(str))
  writer.close()
  const chunks = []
  const reader = stream.readable.getReader()
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
  }
  const blob = new Blob(chunks)
  const buf = await blob.arrayBuffer()
  return btoa(String.fromCharCode(...new Uint8Array(buf)))
}

async function decompress(b64) {
  const bytes = Uint8Array.from(atob(b64), c => c.charCodeAt(0))
  if (typeof DecompressionStream === 'undefined') {
    return decodeURIComponent(escape(atob(b64)))
  }
  const stream = new DecompressionStream('gzip')
  const writer = stream.writable.getWriter()
  writer.write(bytes)
  writer.close()
  const chunks = []
  const reader = stream.readable.getReader()
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    chunks.push(value)
  }
  const decoder = new TextDecoder()
  return decoder.decode(new Uint8Array(chunks.flatMap(c => [...c])))
}

export async function encodeShareLink(facility, residents) {
  const payload = {
    v: 1,
    facility: { id: facility.id, name: facility.name, address: facility.address },
    residents: stripPhotos(residents),
  }
  const compressed = await compress(JSON.stringify(payload))
  const url = new URL(window.location.href)
  url.hash = `share=${encodeURIComponent(compressed)}`
  return url.toString()
}

export async function decodeShareLink(hash) {
  const match = hash.match(/share=(.+)/)
  if (!match) return null
  try {
    const json = await decompress(decodeURIComponent(match[1]))
    const payload = JSON.parse(json)
    if (!payload?.v || !payload?.facility || !payload?.residents) return null
    return payload
  } catch {
    return null
  }
}

export function hasShareLink() {
  return window.location.hash.includes('share=')
}

export function clearShareLink() {
  history.replaceState(null, '', window.location.pathname + window.location.search)
}
