/**
 * Utility to append automated optimization parameters (f_auto, q_auto)
 * for high-performance responsive media assets.
 */
export function getOptimizedImageUrl(url: string, width?: number): string {
  if (!url) return "";
  
  if (url.includes("res.cloudinary.com")) {
    const parts = url.split("/upload/");
    if (parts.length === 2) {
      const resize = width ? `w_${width},c_limit,` : "";
      return `${parts[0]}/upload/${resize}f_auto,q_auto/${parts[1]}`;
    }
  }

  if (url.includes("images.unsplash.com")) {
    try {
      const urlObj = new URL(url);
      urlObj.searchParams.set("auto", "format");
      urlObj.searchParams.set("q", "80");
      if (width) {
        urlObj.searchParams.set("w", width.toString());
        urlObj.searchParams.set("fit", "max");
      }
      return urlObj.toString();
    } catch {
      return url;
    }
  }

  return url;
}
