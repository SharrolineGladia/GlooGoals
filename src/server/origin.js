/** Browsers send Origin on every POST, so a missing or foreign one is refused. */
export function isSameOrigin(request) {
  try {
    return new URL(request.headers.get('origin')).host === request.headers.get('host');
  } catch {
    return false;
  }
}
