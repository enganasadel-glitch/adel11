import { useEffect, useMemo, useRef, useState } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { Ambulance, Cross, MapPin, ShieldHalf, UserRound, Siren } from "lucide-react";
import type { Map as LMap, LayerGroup } from "leaflet";
import { cn } from "@/lib/utils";
import type { Severity } from "@/lib/demo/data";

export type MarkerKind = "incident" | "hospital" | "station" | "ambulance" | "responder" | "citizen" | "city";

export interface MapMarker {
  id: string;
  lat: number;
  lng: number;
  kind: MarkerKind;
  severity?: Severity | "closed";
  pulse?: boolean;
  busy?: boolean;
  label: string;
  sub?: string;
}

export interface MapLine {
  id: string;
  from: [number, number];
  to: [number, number];
  tone: "responder" | "official";
}

export interface MapFocus {
  lat: number;
  lng: number;
  zoom?: number;
}

const ICONS: Record<Exclude<MarkerKind, "city">, string> = {
  incident: renderToStaticMarkup(<Siren />),
  hospital: renderToStaticMarkup(<Cross />),
  station: renderToStaticMarkup(<ShieldHalf />),
  ambulance: renderToStaticMarkup(<Ambulance />),
  responder: renderToStaticMarkup(<UserRound />),
  citizen: renderToStaticMarkup(<MapPin />),
};

const SIZE: Record<MarkerKind, number> = { incident: 34, hospital: 24, station: 24, ambulance: 26, responder: 24, citizen: 32, city: 20 };

export const JORDAN_CENTER: MapFocus = { lat: 31.2, lng: 36.2, zoom: 7 };

export function JordanMap({
  markers,
  lines = [],
  focus,
  className,
  onMarkerClick,
  scrollZoom = true,
  ariaLabel = "Map",
}: {
  markers: MapMarker[];
  lines?: MapLine[];
  focus?: MapFocus | null;
  className?: string;
  onMarkerClick?: (id: string) => void;
  scrollZoom?: boolean;
  ariaLabel?: string;
}) {
  const el = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LMap | null>(null);
  const layerRef = useRef<LayerGroup | null>(null);
  const LRef = useRef<typeof import("leaflet") | null>(null);
  const clickRef = useRef(onMarkerClick);
  clickRef.current = onMarkerClick;
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    import("leaflet").then((mod) => {
      const L = (mod as unknown as { default?: typeof import("leaflet") }).default ?? mod;
      if (cancelled || !el.current) return;
      LRef.current = L;
      const start = focus ?? JORDAN_CENTER;
      const map = L.map(el.current, { center: [start.lat, start.lng], zoom: start.zoom ?? 7, scrollWheelZoom: scrollZoom, zoomControl: true });
      // Keyless dark basemap (Esri Dark Gray Canvas) + its labels layer.
      const ESRI = "https://server.arcgisonline.com/ArcGIS/rest/services/Canvas";
      L.tileLayer(`${ESRI}/World_Dark_Gray_Base/MapServer/tile/{z}/{y}/{x}`, {
        attribution: "Tiles © Esri — Esri, HERE, Garmin, © OpenStreetMap contributors",
        maxZoom: 16,
      }).addTo(map);
      L.tileLayer(`${ESRI}/World_Dark_Gray_Reference/MapServer/tile/{z}/{y}/{x}`, { maxZoom: 16 }).addTo(map);
      layerRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
      setReady(true);
    });
    const ro = new ResizeObserver(() => mapRef.current?.invalidateSize());
    if (el.current) ro.observe(el.current);
    return () => {
      cancelled = true;
      ro.disconnect();
      mapRef.current?.remove();
      mapRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const key = useMemo(() => JSON.stringify([markers, lines]), [markers, lines]);

  useEffect(() => {
    const L = LRef.current;
    const layer = layerRef.current;
    if (!ready || !L || !layer) return;
    layer.clearLayers();
    for (const ln of lines) {
      L.polyline([ln.from, ln.to], { className: `fr-route fr-route-${ln.tone}`, weight: 3, opacity: 0.9 }).addTo(layer);
    }
    for (const m of markers) {
      const size = SIZE[m.kind];
      const html =
        m.kind === "city"
          ? `<div class="fr-marker" data-kind="city" style="height:${size}px">${escapeHtml(m.label)}</div>`
          : `<div class="fr-marker" data-kind="${m.kind}" data-sev="${m.severity ?? ""}" data-pulse="${!!m.pulse}" data-busy="${!!m.busy}" style="width:${size}px;height:${size}px">${ICONS[m.kind]}</div>`;
      const icon = L.divIcon({ html, className: "", iconSize: m.kind === "city" ? undefined : [size, size], iconAnchor: m.kind === "city" ? [30, 10] : [size / 2, size / 2] });
      const mk = L.marker([m.lat, m.lng], { icon, zIndexOffset: m.kind === "incident" ? 1000 : m.kind === "citizen" ? 900 : 0, keyboard: true, title: m.label });
      if (m.kind !== "city") {
        mk.bindTooltip(`<strong>${escapeHtml(m.label)}</strong>${m.sub ? `<br/><span style="opacity:.75">${escapeHtml(m.sub)}</span>` : ""}`, { direction: "top", offset: [0, -size / 2] });
      }
      mk.on("click", () => clickRef.current?.(m.id));
      mk.addTo(layer);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, key]);

  useEffect(() => {
    if (!ready || !focus || !mapRef.current) return;
    mapRef.current.flyTo([focus.lat, focus.lng], focus.zoom ?? 12, { duration: 0.9 });
  }, [ready, focus?.lat, focus?.lng, focus?.zoom]);

  return <div ref={el} role="region" aria-label={ariaLabel} className={cn("relative z-0 h-full w-full overflow-hidden rounded-2xl", className)} />;
}

function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
