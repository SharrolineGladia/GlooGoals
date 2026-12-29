import { Fraunces, Inter } from 'next/font/google';
import './globals.css';

const heading = Fraunces({ subsets: ['latin'], variable: '--font-heading' });
const body = Inter({ subsets: ['latin'], variable: '--font-body' });

export const metadata = {
  title: { default: 'GlooGoals', template: '%s · GlooGoals' },
  description: 'A private journal and growth archive.',
  robots: { index: false, follow: false },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${heading.variable} ${body.variable}`}>
      <body>{children}</body>
    </html>
  );
}
