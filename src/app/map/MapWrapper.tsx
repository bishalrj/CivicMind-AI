"use client";

import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';

const DynamicMapView = dynamic(() => import('./MapView'), { 
  ssr: false,
  loading: () => (
    <div className="w-full h-[calc(100vh-100px)] flex items-center justify-center bg-muted">
      <Loader2 className="animate-spin text-muted-foreground h-8 w-8" />
    </div>
  )
});

export default function MapWrapper({ issues }: { issues: any[] }) {
  return <DynamicMapView issues={issues} />;
}
