import { describe, expect, it } from 'vitest';
import { parseDriveId } from '../src/lib/drive';

const id = '1AbCdEfGhIjKlMnOpQrStUvWxYz_-0123';

describe('parseDriveId', () => {
  it.each([
    `https://drive.google.com/file/d/${id}/view?usp=sharing`,
    `https://drive.google.com/file/d/${id}/view?usp=drivesdk`,
    `https://drive.google.com/file/d/${id}/preview`,
    `https://drive.google.com/open?id=${id}`,
    `https://drive.google.com/uc?export=view&id=${id}`,
    `  https://drive.google.com/file/d/${id}  `,
  ])('reads the ID from %s', (link) => {
    expect(parseDriveId(link)).toBe(id);
  });

  it.each([
    '',
    'not a link',
    `http://drive.google.com/file/d/${id}/view`,
    `https://example.com/file/d/${id}/view`,
    `https://drive.google.com.evil.com/file/d/${id}/view`,
    `https://drive.google.com/drive/folders/${id}`,
    'https://drive.google.com/file/d/short/view',
    'https://drive.google.com/file/d/bad"chars<here>/view',
  ])('rejects %s', (link) => {
    expect(parseDriveId(link)).toBeNull();
  });
});
