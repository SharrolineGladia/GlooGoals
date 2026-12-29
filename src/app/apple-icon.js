import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', alignItems: 'center', justifyContent: 'center', background: '#95502f' }}>
        <div style={{ display: 'flex', width: 110, height: 110, borderRadius: 55, border: '18px solid #faf6ee', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ width: 34, height: 34, borderRadius: 17, background: '#faf6ee' }} />
        </div>
      </div>
    ),
    size,
  );
}
