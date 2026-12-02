/** Widths pre-rendered by scripts/optimize-images.ts; must match images.deviceSizes + imageSizes in next.config.mjs. */
export const IMAGE_WIDTHS = [64, 128, 256, 384, 640, 960, 1280, 1920] as const

/** Directory under public/ that holds the generated variants. */
export const IMAGE_VARIANT_DIR = "_img"
