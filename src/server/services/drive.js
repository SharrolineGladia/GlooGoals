import { driveOriginalUrl, typeFromName } from '@/lib/drive';

/**
 * Looks at a file's public page to see whether anyone with the link can open it
 * and what it is. Google does not promise this, so "unknown" is a normal answer.
 */
export async function inspectDriveFile(id, fetcher = fetch) {
  try {
    // The address is always drive.google.com with a validated id.
    const response = await fetcher(driveOriginalUrl(id), {
      redirect: 'manual',
      signal: AbortSignal.timeout(8000),
    });
    if (response.status !== 200) return { access: response.status < 500 ? 'restricted' : 'unknown', type: null };
    const name = (await response.text()).match(/<meta property="og:title" content="([^"]*)"/)?.[1] ?? '';
    return { access: 'public', type: typeFromName(name) };
  } catch {
    return { access: 'unknown', type: null };
  }
}
