"use client";

import { useState } from "react";
import { useLocale } from "@/i18n/LocaleProvider";

export function LocationActions({
  address,
  mapLat,
  mapLng,
}: {
  address: string;
  mapLat?: number | null;
  mapLng?: number | null;
}) {
  const { t } = useLocale();
  const [copied, setCopied] = useState(false);
  const mapsQuery = encodeURIComponent(address);
  const googleMapsUrl =
    mapLat != null && mapLng != null
      ? `https://www.google.com/maps/search/?api=1&query=${mapLat},${mapLng}`
      : `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;
  const appleMapsUrl =
    mapLat != null && mapLng != null
      ? `https://maps.apple.com/?ll=${mapLat},${mapLng}&q=${mapsQuery}`
      : `https://maps.apple.com/?q=${mapsQuery}`;

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(address);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  async function shareLocation() {
    const shareData = {
      title: "Adakeea Grill",
      text: address,
      url: googleMapsUrl,
    };
    if (typeof navigator.share === "function") {
      try {
        await navigator.share(shareData);
        return;
      } catch {
        /* cancelled */
      }
    }
    await copyAddress();
  }

  return (
    <div className="location-actions">
      <button type="button" className="btn btn-ghost location-actions__btn" onClick={copyAddress}>
        <CopyIcon />
        {copied ? t.contact.copied : t.contact.copyAddress}
      </button>
      <a className="btn btn-accent location-actions__btn" href={googleMapsUrl} target="_blank" rel="noreferrer">
        <PinIcon />
        Google Maps
      </a>
      <a className="btn btn-ghost location-actions__btn" href={appleMapsUrl} target="_blank" rel="noreferrer">
        <PinIcon />
        Apple Maps
      </a>
      <button type="button" className="btn btn-ghost location-actions__btn" onClick={shareLocation}>
        <ShareIcon />
        {t.contact.share}
      </button>
    </div>
  );
}

function CopyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2" stroke="currentColor" strokeWidth="2" />
      <path d="M5 15V5a2 2 0 0 1 2-2h10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

function PinIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 22s7-6.2 7-12a7 7 0 1 0-14 0c0 5.8 7 12 7 12Z" stroke="currentColor" strokeWidth="2" />
      <circle cx="12" cy="10" r="2.5" stroke="currentColor" strokeWidth="2" />
    </svg>
  );
}

function ShareIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="18" cy="5" r="2.5" stroke="currentColor" strokeWidth="2" />
      <circle cx="6" cy="12" r="2.5" stroke="currentColor" strokeWidth="2" />
      <circle cx="18" cy="19" r="2.5" stroke="currentColor" strokeWidth="2" />
      <path d="M8.2 10.8 15.8 6.2M8.2 13.2l7.6 4.6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
