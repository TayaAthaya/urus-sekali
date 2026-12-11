'use client';

import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { InfoInstansi } from '@/data/kota-malang-kb';

interface MalangInteractiveMapProps {
  instansiList: InfoInstansi[];
  selectedId: string;
  onSelect: (id: string) => void;
}

export function MalangInteractiveMap({
  instansiList,
  selectedId,
  onSelect,
}: MalangInteractiveMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const markersRef = useRef<Map<string, L.Marker>>(new Map());
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [-7.973, 112.636],
      zoom: 13,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersRef.current.clear();
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current.clear();

    const bounds = L.latLngBounds([]);

    instansiList.forEach((inst, idx) => {
      const aktif = inst.id === selectedId;
      const icon = L.divIcon({
        className: 'urussekali-map-pin',
        html: `<div style="
          display:flex;align-items:center;justify-content:center;
          width:${aktif ? '32px' : '26px'};height:${aktif ? '32px' : '26px'};
          border-radius:9999px;
          background:${aktif ? '#1d4ed8' : '#ffffff'};
          color:${aktif ? '#ffffff' : '#1d4ed8'};
          border:2px solid ${aktif ? '#ffffff' : '#1d4ed8'};
          box-shadow:0 2px 8px rgba(17,24,39,0.28);
          font-family:var(--font-mono),monospace;
          font-size:12px;font-weight:600;
          cursor:pointer;
        ">${idx + 1}</div>`,
        iconSize: aktif ? [32, 32] : [26, 26],
        iconAnchor: aktif ? [16, 16] : [13, 13],
      });

      const marker = L.marker([inst.koordinat.lat, inst.koordinat.lng], {
        icon,
        zIndexOffset: aktif ? 500 : 0,
      }).addTo(map);

      marker.bindPopup(
        `<div style="font-family:var(--font-sans),sans-serif;min-width:190px;max-width:240px;">
          <p style="margin:0;font-weight:600;font-size:13px;color:#111827;">${inst.nama}</p>
          <p style="margin:4px 0 0;font-size:12px;color:#4b5565;">${inst.alamat}</p>
          <p style="margin:4px 0 0;font-size:11px;color:#6b7487;">${inst.jam_layanan}</p>
          <a href="${inst.maps_url}" target="_blank" rel="noreferrer" style="display:inline-block;margin-top:6px;font-size:12px;font-weight:500;color:#1d4ed8;text-decoration:none;">Buka di Google Maps &rarr;</a>
        </div>`,
        { closeButton: true }
      );

      marker.on('click', () => {
        onSelectRef.current(inst.id);
      });

      markersRef.current.set(inst.id, marker);
      bounds.extend([inst.koordinat.lat, inst.koordinat.lng]);

      if (aktif) {
        marker.openPopup();
      }
    });

    if (instansiList.length > 1) {
      map.fitBounds(bounds, { padding: [36, 36], maxZoom: 14 });
    } else if (instansiList.length === 1) {
      const satu = instansiList[0];
      map.setView([satu.koordinat.lat, satu.koordinat.lng], 15);
    }
  }, [instansiList]);

  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    instansiList.forEach((inst, idx) => {
      const marker = markersRef.current.get(inst.id);
      if (!marker) return;
      const aktif = inst.id === selectedId;
      marker.setIcon(
        L.divIcon({
          className: 'urussekali-map-pin',
          html: `<div style="
            display:flex;align-items:center;justify-content:center;
            width:${aktif ? '32px' : '26px'};height:${aktif ? '32px' : '26px'};
            border-radius:9999px;
            background:${aktif ? '#1d4ed8' : '#ffffff'};
            color:${aktif ? '#ffffff' : '#1d4ed8'};
            border:2px solid ${aktif ? '#ffffff' : '#1d4ed8'};
            box-shadow:0 2px 8px rgba(17,24,39,0.28);
            font-family:var(--font-mono),monospace;
            font-size:12px;font-weight:600;
            cursor:pointer;
          ">${idx + 1}</div>`,
          iconSize: aktif ? [32, 32] : [26, 26],
          iconAnchor: aktif ? [16, 16] : [13, 13],
        })
      );
      marker.setZIndexOffset(aktif ? 500 : 0);

      if (aktif) {
        map.flyTo([inst.koordinat.lat, inst.koordinat.lng], 14, {
          duration: 0.45,
        });
        marker.openPopup();
      }
    });
  }, [selectedId, instansiList]);

  return (
    <div
      ref={containerRef}
      className="h-[340px] w-full overflow-hidden rounded-xl border border-[rgba(17,24,39,0.08)] sm:h-[400px]"
    />
  );
}
