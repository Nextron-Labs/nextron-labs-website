/**
 * Pre-renders resized WebP variants of every raster image under public/images into public/_img,
 * so the static export can serve responsive images without an image optimizer (see lib/image-loader.ts).
 * Incremental: a manifest of source hashes lets unchanged images (e.g. from a CI cache) be skipped.
 */
import { createHash } from "node:crypto"
import fs from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"
import { IMAGE_VARIANT_DIR, IMAGE_WIDTHS } from "../lib/image-widths"

const PUBLIC_DIR = path.join(process.cwd(), "public")
const SOURCE_DIR = path.join(PUBLIC_DIR, "images")
const OUTPUT_DIR = path.join(PUBLIC_DIR, IMAGE_VARIANT_DIR)
const MANIFEST = path.join(OUTPUT_DIR, "manifest.json")
// Bump when the encoding settings change so cached variants are rebuilt.
const SETTINGS = `webp-q78-e5-${IMAGE_WIDTHS.join(",")}`

async function* walk(dir: string): AsyncGenerator<string> {
  for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) yield* walk(full)
    else if (/\.(png|jpe?g|webp)$/i.test(entry.name)) yield full
  }
}

async function exists(file: string): Promise<boolean> {
  return fs.access(file).then(
    () => true,
    () => false,
  )
}

async function main() {
  const previous: Record<string, string> = JSON.parse(await fs.readFile(MANIFEST, "utf8").catch(() => "{}"))
  const manifest: Record<string, string> = {}
  let rendered = 0
  let skipped = 0

  for await (const source of walk(SOURCE_DIR)) {
    const relative = path.relative(PUBLIC_DIR, source)
    const base = relative.replace(/\.[a-z]+$/i, "")
    const buffer = await fs.readFile(source)
    const hash = createHash("sha1").update(SETTINGS).update(buffer).digest("hex")
    const targets = IMAGE_WIDTHS.map((width) => ({ width, file: path.join(OUTPUT_DIR, `${base}-${width}.webp`) }))
    manifest[relative] = hash

    if (previous[relative] === hash && (await Promise.all(targets.map((t) => exists(t.file)))).every(Boolean)) {
      skipped++
      continue
    }

    await fs.mkdir(path.dirname(targets[0].file), { recursive: true })
    await Promise.all(
      targets.map(({ width, file }) =>
        sharp(buffer).rotate().resize({ width, withoutEnlargement: true }).webp({ quality: 78, effort: 5 }).toFile(file),
      ),
    )
    rendered++
  }

  await fs.mkdir(OUTPUT_DIR, { recursive: true })
  await fs.writeFile(MANIFEST, JSON.stringify(manifest, null, 2))
  console.log(`Image variants: ${rendered} images rendered, ${skipped} unchanged → public/${IMAGE_VARIANT_DIR}`)
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
