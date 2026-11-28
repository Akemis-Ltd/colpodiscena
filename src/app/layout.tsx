import type { Metadata } from 'next';
import { Playfair_Display, Plus_Jakarta_Sans } from 'next/font/google';
import Script from 'next/script';
import './globals.css';

const playfair = Playfair_Display({
  subsets: ['latin'],
  weight: ['500', '700', '800'],
  style: ['normal', 'italic'],
  variable: '--font-display',
  display: 'swap',
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-body',
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Compagnie Colpo Di Scena — Coup de Théâtre · Clown, Spectacles & Formations',
  description:
    'Compagnie Colpo Di Scena : spectacles de clown de théâtre d’après Shakespeare (Une Ombre Qui Marche, Richard 3), ateliers clown (Bègles, Capbreton, Castelginest, Saint-Jory), interventions en entreprise et en milieu de soins.',
  icons: {
    icon: '/assets/favicon.svg',
  },
  openGraph: {
    title: 'Compagnie Colpo Di Scena — Coup de Théâtre',
    description:
      'Spectacles tout public, ateliers clown et interventions artistiques en entreprise et milieu de soins (Pays Basque, Landes, Bordeaux, Toulouse).',
    images: ['/assets/img/une-ombre-spotlight.webp'],
    locale: 'fr_FR',
    type: 'website',
  },
};

const GA_ID = process.env.NEXT_PUBLIC_GA_ID || 'G-TGH7YCCMT6';
const META_PIXEL_ID = process.env.NEXT_PUBLIC_META_PIXEL_ID || '4167015623544076';

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="fr" className={`${playfair.variable} ${jakarta.variable}`}>
      <body>
        {children}
        {GA_ID ? (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga4-init" strategy="afterInteractive">
              {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('js', new Date());
gtag('config', '${GA_ID}');`}
            </Script>
          </>
        ) : null}
        {META_PIXEL_ID ? (
          <Script id="meta-pixel-init" strategy="afterInteractive">
            {`!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${META_PIXEL_ID}');
fbq('track', 'PageView');`}
          </Script>
        ) : null}
      </body>
    </html>
  );
}
