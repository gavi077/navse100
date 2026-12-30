// Interleaved straight RGBA followed by one quantised depth byte per pixel.
// Every orbit sample comes from geometry, including the three views between
// successive whole degrees. Only the final movie ships to the browser.
import fs from 'node:fs'
import {join} from 'node:path'
import {zstdDecompressSync} from 'node:zlib'
export const width=960, height=720, detailHeight=432, steps=1440
export function readFrame(index) {
  const file=join(process.env.FRAMES_DIR||'art/frames',String(index).padStart(4,'0')+'.zst')
  const size=width*(index>=steps?detailHeight:height)*5
  const pixels=zstdDecompressSync(fs.readFileSync(file),{maxOutputLength:size})
  if (pixels.length!==size) throw new Error('Invalid colour/depth plane in '+file)
  return new Uint8ClampedArray(pixels.buffer,pixels.byteOffset,pixels.length)
}
