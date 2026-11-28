import type { Metadata } from 'next';
import Script from 'next/script';
import './globals.css';

export const metadata: Metadata = {
  metadataBase: new URL('https://colpodiscena.vercel.app'),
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
    <html lang="fr">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,500;0,700;0,800;1,400;1,600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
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
