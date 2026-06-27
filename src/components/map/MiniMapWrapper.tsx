"use client";

import dynamic from 'next/dynamic';

const DynamicMiniMap = dynamic(() => import('./MiniMap'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-muted">
      <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary"></div>
    </div>
  )
});

export function MiniMapWrapper({ lat, lng }: { lat: number, lng: number }) {
  return <DynamicMiniMap lat={lat} lng={lng} />;
}
