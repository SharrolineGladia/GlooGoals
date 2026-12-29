// Every Google Drive address used by the app is built here, so it can be
// replaced in one place if Google changes it.

const ID_PATTERN = /^[A-Za-z0-9_-]{10,}$/;

/** Returns the file ID from a Drive share link, or null if it is not one. */
export function parseDriveId(link) {
  let url;
  try {
    url = new URL(String(link).trim());
  } catch {
    return null;
  }

  if (url.protocol !== 'https:') return null;
  if (url.hostname !== 'drive.google.com') return null;

  const fromPath = url.pathname.match(/^\/file\/d\/([^/]+)/)?.[1];
  const fromQuery = ['/open', '/uc', '/thumbnail'].includes(url.pathname)
    ? url.searchParams.get('id')
    : null;
  const id = fromPath ?? fromQuery;

  return id && ID_PATTERN.test(id) ? id : null;
}

export const driveImageUrl = (id, width = 1600) =>
  `https://drive.google.com/thumbnail?id=${id}&sz=w${width}`;

export const driveVideoUrl = (id) => `https://drive.google.com/file/d/${id}/preview`;

export const driveOriginalUrl = (id) => `https://drive.google.com/file/d/${id}/view`;

/** Guesses "image" or "video" from a file name, or null. */
export function typeFromName(name) {
  if (/\.(jpe?g|png|gif|webp|heic|heif|avif|bmp|tiff?)$/i.test(name)) return 'image';
  if (/\.(mp4|mov|m4v|webm|avi|mkv|3gp|mts)$/i.test(name)) return 'video';
  return null;
}
