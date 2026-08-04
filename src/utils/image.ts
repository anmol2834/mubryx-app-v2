const API_BASE = 'http://10.0.2.2:3000'; // Default dev backend URL (or local host)

/**
 * Format image path to full URL safely. Handles relative asset paths, absolute URLs, and fallbacks.
 */
export function getImageUrl(imagePath?: string | null, fallback = 'https://images.unsplash.com/photo-1581578731548-c64695cc6952?q=80&w=800&auto=format&fit=crop'): string {
  if (!imagePath || imagePath.trim() === '') {
    return fallback;
  }

  const trimmed = imagePath.trim();

  // If already an absolute HTTP/HTTPS URL or data URI
  if (/^(http|https|data):/i.test(trimmed)) {
    return trimmed;
  }

  // Handle leading slashes for relative backend asset paths
  const relativePath = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return `${API_BASE}${relativePath}`;
}
