/**
 * Shared formatting utilities used across client & server components.
 */

export function formatPrice(price: number | string): string {
  return new Intl.NumberFormat("vi-VN").format(Number(price)) + "đ";
}

const PLACEHOLDER_BASE = "https://placehold.co";

/**
 * Resolves a Cloudinary public ID (or full URL) into a renderable image URL.
 * Falls back to a placeholder when the input is empty or the cloud name is
 * unavailable.
 *
 * `process.env.CLOUDINARY_CLOUD_NAME` is exposed to both server and client
 * via next.config.ts `env` option.
 */
export function getImageUrl(
  url: string | null | undefined,
  opts: { width?: number; fallbackSize?: number } = {}
): string {
  const { width = 400, fallbackSize } = opts;
  const size = fallbackSize ?? width;
  const defaultImage = `${PLACEHOLDER_BASE}/${size}x${size}/png?text=Product`;

  if (!url) return defaultImage;

  const firstUrl = url.includes(",") ? url.split(",")[0] : url;

  if (firstUrl.startsWith("http") || firstUrl.startsWith("/")) return firstUrl;

  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  if (cloudName) {
    return `https://res.cloudinary.com/${cloudName}/image/upload/w_${width},q_auto,f_auto/${firstUrl}`;
  }

  return defaultImage;
}
