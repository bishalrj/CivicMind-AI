"use client";

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { useRouter } from 'next/navigation';
import { useState, useEffect, useRef } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

// Fix for default marker icons in Next.js/Leaflet
const icon = L.icon({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const defaultCenter: [number, number] = [40.7128, -74.0060];

function MapUpdater({ center, zoom }: { center: [number, number], zoom: number }) {
  const map = useMap();
  useEffect(() => {
    if (center && center.length === 2 && !isNaN(center[0]) && !isNaN(center[1])) {
      map.setView(center, zoom);
    }
  }, [center, zoom, map]);
  return null;
}

export default function MapView({ issues }: { issues: any[] }) {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchResult, setSearchResult] = useState<{ lat: number, lng: number, name: string } | null>(null);

  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const dropdownRef = useRef<HTMLFormElement>(null);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim().length > 2 && showSuggestions) {
        searchLocation(searchQuery);
      } else {
        setSuggestions([]);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [searchQuery, showSuggestions]);

  // Click outside to close
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchLocation = async (query: string) => {
    setIsSearching(true);
    setSearchError(null);
    try {
      const res = await fetch(`/api/location/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setSuggestions(data || []);
      setSelectedIndex(-1);
    } catch (err) {
      console.error(err);
      setSuggestions([]);
      setSearchError("Failed to search location");
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectSuggestion = (suggestion: any) => {
    setSearchQuery(suggestion.display_name);
    setSearchResult({
      lat: parseFloat(suggestion.lat),
      lng: parseFloat(suggestion.lon),
      name: suggestion.display_name
    });
    setShowSuggestions(false);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!showSuggestions || suggestions.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev < suggestions.length - 1 ? prev + 1 : prev));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex((prev) => (prev > 0 ? prev - 1 : prev));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
        handleSelectSuggestion(suggestions[selectedIndex]);
      }
    } else if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (suggestions.length > 0 && selectedIndex >= 0) {
      handleSelectSuggestion(suggestions[selectedIndex]);
    } else if (suggestions.length > 0) {
      handleSelectSuggestion(suggestions[0]);
    } else if (searchQuery.trim().length > 2) {
      searchLocation(searchQuery);
    }
  };

  const validIssues = issues.filter(issue => {
    if (issue.latitude === null || issue.latitude === undefined || issue.longitude === null || issue.longitude === undefined) return false;
    const lat = Number(issue.latitude);
    const lng = Number(issue.longitude);
    return !isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
  });

  const defaultMapCenter = validIssues.length > 0
    ? [Number(validIssues[0].latitude), Number(validIssues[0].longitude)] as [number, number]
    : defaultCenter;

  const currentCenter = searchResult ? [searchResult.lat, searchResult.lng] as [number, number] : defaultMapCenter;

  return (
    <div className="w-full flex flex-col gap-4">
      <form onSubmit={handleSearch} className="flex gap-2 relative z-10 w-full max-w-md" ref={dropdownRef}>
        <div className="relative flex-1">
          <Input 
            placeholder="Search city, state, or address..." 
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setShowSuggestions(true);
            }}
            onKeyDown={handleKeyDown}
            onFocus={() => {
              if (searchQuery.trim().length > 2) setShowSuggestions(true);
            }}
            disabled={isSearching}
            autoComplete="off"
          />
          {/* Autocomplete Dropdown */}
          {showSuggestions && searchQuery.trim().length > 2 && (
            <div className="absolute z-50 w-full mt-1 bg-background border border-border rounded-md shadow-lg overflow-hidden max-h-60 overflow-y-auto">
              {isSearching ? (
                <div className="flex items-center justify-center p-4 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin mr-2" />
                  <span className="text-sm">Searching...</span>
                </div>
              ) : suggestions.length > 0 ? (
                <ul className="py-1">
                  {suggestions.map((suggestion, index) => (
                    <li 
                      key={suggestion.place_id || index}
                      className={`px-4 py-2 text-sm cursor-pointer flex items-start gap-2 ${selectedIndex === index ? 'bg-primary/10 text-primary' : 'hover:bg-muted'}`}
                      onClick={() => handleSelectSuggestion(suggestion)}
                    >
                      <Search className="h-4 w-4 mt-0.5 shrink-0 opacity-50" />
                      <span className="line-clamp-2">{suggestion.display_name}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-4 text-sm text-center text-muted-foreground">
                  No locations found
                </div>
              )}
            </div>
          )}
        </div>
        <Button type="submit" disabled={isSearching} className="gap-2">
          {isSearching ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          {isSearching ? "Searching..." : "Search"}
        </Button>
      </form>
      
      {searchError && (
        <div className="text-sm text-destructive font-medium">{searchError}</div>
      )}

      {validIssues.length === 0 && !searchResult && (
        <div className="bg-muted/50 border border-dashed rounded-md p-3 text-center">
          <p className="text-sm font-medium text-muted-foreground">No issues with valid coordinates found.</p>
        </div>
      )}

      <div className="w-full h-[calc(100vh-160px)] rounded-none overflow-hidden z-0 relative border border-[#222222]">
        <MapContainer 
          center={currentCenter} 
          zoom={searchResult ? 15 : 13} 
          style={{ height: '100%', width: '100%', zIndex: 0 }}
        >
          <MapUpdater center={currentCenter} zoom={searchResult ? 15 : 13} />
          <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {issues.map((issue) => {
          // 1. Log all issue coordinates
          console.log(`Processing issue ${issue.id} from Supabase: [${issue.latitude}, ${issue.longitude}]`);
          
          // 2. Verify not null and 3. Convert coordinates
          if (issue.latitude === null || issue.latitude === undefined || issue.longitude === null || issue.longitude === undefined) {
            console.warn(`Skipping issue ${issue.id}: coordinates are missing.`);
            return null;
          }

          const lat = Number(issue.latitude);
          const lng = Number(issue.longitude);
          
          // 4. Validate coordinate bounds
          const isValid = !isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
          
          if (!isValid) {
            console.warn(`Skipping invalid marker for issue ${issue.id}: [${issue.latitude}, ${issue.longitude}]`);
            return null; // Skip invalid coordinates
          }

          console.log(`Rendering marker for issue ${issue.id} at [${lat}, ${lng}]`);

          return (
            // 5. Render markers
            <Marker
              key={issue.id}
              position={[lat, lng]}
              icon={icon}
            >
              <Popup>
                <div className="p-1 max-w-[200px] cursor-pointer" onClick={() => router.push(`/issue/${issue.id}`)}>
                  <h3 className="font-bold text-sm mb-1">{issue.category}</h3>
                  <p className="text-xs text-muted-foreground mb-1">{issue.location}</p>
                  {/* 6. Temporary popup showing issue id, latitude, longitude */}
                  <div className="bg-muted p-2 rounded text-[10px] text-muted-foreground font-mono mb-2">
                    <div>ID: {issue.id}</div>
                    <div>Lat: {lat.toFixed(6)}</div>
                    <div>Lng: {lng.toFixed(6)}</div>
                  </div>
                  <div className="text-xs font-semibold text-primary underline">View Details</div>
                </div>
              </Popup>
            </Marker>
          );
        })}

        {/* Temporary Search Marker */}
        {searchResult && (
          <Marker position={[searchResult.lat, searchResult.lng]} icon={icon}>
            <Popup>
              <div className="p-1 max-w-[200px]">
                <h3 className="font-bold text-sm mb-1">Search Result</h3>
                <p className="text-xs text-muted-foreground">{searchResult.name}</p>
              </div>
            </Popup>
          </Marker>
        )}
      </MapContainer>
    </div>
  </div>
  );
}
