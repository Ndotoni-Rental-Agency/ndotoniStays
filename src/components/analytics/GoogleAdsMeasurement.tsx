'use client';

import Script from 'next/script';
import { usePathname } from 'next/navigation';
import { useEffect } from 'react';
import { GOOGLE_ADS_ID, recordWhatsAppEnquiry } from '@/lib/ads-measurement';

export function GoogleAdsMeasurement() {
  const pathname = usePathname();
  const guestPage = pathname === '/' || /^\/(search|property|booking)(\/|$)/.test(pathname || '');
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      const target = event.target instanceof Element ? event.target.closest('a[href]') : null;
      if (!(target instanceof HTMLAnchorElement)) return;
      try {
        const url = new URL(target.href);
        if (url.hostname === 'wa.me' || url.hostname === 'api.whatsapp.com') recordWhatsAppEnquiry();
      } catch { /* Ignore invalid links. */ }
    };
    if (!guestPage) return;
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [guestPage]);

  if (!guestPage) return null;

  return <>
    <Script id="google-ads-init" strategy="afterInteractive">{`
      window.dataLayer = window.dataLayer || [];
      window.gtag = window.gtag || function(){dataLayer.push(arguments);};
      gtag('js', new Date());
      var adsPage = new URL(location.origin + location.pathname);
      var adsQuery = new URLSearchParams(location.search);
      ['gclid', 'gbraid', 'wbraid', 'utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach(function(key){
        var value = adsQuery.get(key); if (value) adsPage.searchParams.set(key, value);
      });
      gtag('config', '${GOOGLE_ADS_ID}', {page_location: adsPage.href, page_referrer: document.referrer ? new URL(document.referrer).origin : '', allow_enhanced_conversions: false, allow_ad_personalization_signals: false});
    `}</Script>
    <Script src={`https://www.googletagmanager.com/gtag/js?id=${GOOGLE_ADS_ID}`} strategy="afterInteractive" />
  </>;
}
