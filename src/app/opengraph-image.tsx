import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { ImageResponse } from 'next/og';
import { baseDomain, blogName } from '@/config/const';

// Default share image for every page that does not set its own.
export const alt = blogName;
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

// Dark canvas and light ink from design.md.
const CANVAS = '#000000';
const INK = '#ffffff';
const MUTED = '#a1a1aa';
const LINE = '#27272a';

const font = (weight: string) =>
  readFile(path.join(process.cwd(), 'node_modules/pretendard/dist/public/static', `Pretendard-${weight}.otf`));

export default async function Image() {
  const [bold, regular] = await Promise.all([font('ExtraBold'), font('Regular')]);
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          background: CANVAS,
          color: INK,
          padding: 80,
          fontFamily: 'Pretendard',
        }}
      >
        <svg width="112" height="112" viewBox="14 32 104 64" fill={INK}>
          <path d="M42.1806 32H19.3677C16.4032 32 14 34.4129 14 37.3895V90.6105C14 93.5871 16.4032 96 19.3677 96H42.1806C45.1452 96 47.5484 93.5871 47.5484 90.6105V37.3895C47.5484 34.4129 45.1452 32 42.1806 32Z" />
          <path d="M48.3848 64L61.8041 40.0842C63.4815 34.6947 66.8364 32 71.8686 32H108.772C114.922 32 117.998 34.1333 117.998 38.4V41.7684L105.92 64L117.998 86.2316V89.6C117.998 93.8667 114.922 96 108.772 96H71.8686C66.8364 96 63.4815 93.3053 61.8041 87.9158L48.3848 64Z" />
        </svg>
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 144, fontWeight: 800, lineHeight: 1.1 }}>6-keem</div>
          <div style={{ fontSize: 48, color: MUTED, marginTop: 8 }}>{blogName}</div>
        </div>
        <div
          style={{
            display: 'flex',
            borderTop: `2px solid ${LINE}`,
            paddingTop: 28,
            fontSize: 32,
            color: MUTED,
          }}
        >
          {new URL(baseDomain).host}
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: 'Pretendard', data: bold, weight: 800, style: 'normal' },
        { name: 'Pretendard', data: regular, weight: 400, style: 'normal' },
      ],
    },
  );
}
