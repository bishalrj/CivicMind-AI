import { supabase } from '@/lib/supabase';
import MapWrapper from './MapWrapper';

export const revalidate = 30;

export default async function MapPage() {
  const { data: issues } = await supabase
    .from('issues')
    .select('id, latitude, longitude, category, location, status')
    .not('latitude', 'is', null)
    .not('longitude', 'is', null);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <h1 className="text-3xl font-bold tracking-tight">Interactive Map</h1>
        <p className="text-muted-foreground mt-2">
          View all reported issues across the city.
        </p>
      </div>
      
      <div className="w-full border border-border rounded-xl overflow-hidden bg-muted">
        <MapWrapper issues={issues || []} />
      </div>
    </div>
  );
}
