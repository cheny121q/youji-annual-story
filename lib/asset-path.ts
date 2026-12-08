/** Public asset URLs for root hosting and GitHub Pages project paths. */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/$/, "");

export function assetPath(path: string): string {
  if (!path.startsWith("/") || path.startsWith("//") || !BASE_PATH || path.startsWith(`${BASE_PATH}/`)) return path;
  return `${BASE_PATH}${path}`;
}
