"use client";

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { MapPin, Camera, Video, Loader2 } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function ReportPage() {
  const router = useRouter();
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string | null>(null);
  const [location, setLocation] = useState('');
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [suggestions, setSuggestions] = useState<any[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedIndex, setSelectedIndex] = useState(-1);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (location.trim().length > 2 && showSuggestions) {
        searchLocation(location);
      } else {
        setSuggestions([]);
      }
    }, 500);

    return () => clearTimeout(timer);
  }, [location, showSuggestions]);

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
    try {
      const res = await fetch(`/api/location/search?q=${encodeURIComponent(query)}`);
      const data = await res.json();
      setSuggestions(data || []);
      setSelectedIndex(-1);
    } catch (err) {
      console.error(err);
      setSuggestions([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleSelectSuggestion = (suggestion: any) => {
    setLocation(suggestion.display_name);
    setLatitude(parseFloat(suggestion.lat));
    setLongitude(parseFloat(suggestion.lon));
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

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      setImagePreview(result);
      
      // Extract base64 without the data URL prefix
      const base64Data = result.split(',')[1];
      setImageBase64(base64Data);
      setMimeType(file.type);
    };
    reader.readAsDataURL(file);
  };

  const detectLocation = () => {
    setIsLocating(true);
    if ('geolocation' in navigator) {
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          setLatitude(lat);
          setLongitude(lon);
          
          try {
            const res = await fetch(`/api/location/reverse?lat=${lat}&lng=${lon}`);
            const data = await res.json();
            if (data && data.display_name) {
              setLocation(data.display_name);
            } else {
              setLocation(`${lat.toFixed(6)}, ${lon.toFixed(6)}`);
            }
          } catch (err) {
            setLocation(`${lat.toFixed(6)}, ${lon.toFixed(6)}`);
          }
          
          setShowSuggestions(false);
          setIsLocating(false);
        },
        (error) => {
          console.error('Error getting location:', error);
          alert('Could not auto-detect location. Please type it manually.');
          setIsLocating(false);
        }
      );
    } else {
      alert('Geolocation is not supported by your browser.');
      setIsLocating(false);
    }
  };

  const handleSubmit = async () => {
    if (!imageBase64) {
      alert("Please upload an image first.");
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/analyze-issue', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64,
          mimeType,
          location,
          latitude,
          longitude,
          description
        }),
      });

      const data = await response.json();
      if (data.success) {
        router.push(`/issue/${data.id}`);
      } else {
        alert("Failed to analyze issue: " + data.error);
      }
    } catch (error) {
      console.error(error);
      alert("An error occurred during submission.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="container mx-auto max-w-2xl px-4 py-12">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Report an Issue</h1>
        <p className="text-muted-foreground mt-2">
          Provide details about the infrastructure issue. Our AI will analyze your media and route it automatically.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Issue Details</CardTitle>
          <CardDescription>Upload media and describe what you see.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Image Upload</Label>
              <div 
                className="relative border-2 border-dashed border-border rounded-xl flex flex-col items-center justify-center gap-2 hover:border-primary/50 hover:bg-primary/5 transition-colors cursor-pointer text-muted-foreground overflow-hidden h-36"
              >
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleImageUpload} 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
                />
                {imagePreview ? (
                  <Image src={imagePreview} alt="Preview" fill className="object-cover" />
                ) : (
                  <>
                    <Camera className="h-8 w-8 mb-2" />
                    <span className="text-sm font-medium">Click to upload photo</span>
                    <span className="text-xs">JPEG, PNG up to 10MB</span>
                  </>
                )}
              </div>
            </div>
            <div className="space-y-2">
              <Label>Video Upload (Optional)</Label>
              <div className="border-2 border-dashed border-border rounded-xl h-36 flex flex-col items-center justify-center gap-2 hover:border-primary/50 hover:bg-primary/5 transition-colors cursor-pointer text-muted-foreground">
                <Video className="h-8 w-8 mb-2" />
                <span className="text-sm font-medium">Click to upload video</span>
                <span className="text-xs">MP4, MOV up to 50MB</span>
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <Label htmlFor="location">Location</Label>
              <Button 
                variant="ghost" 
                size="sm" 
                className="h-8 text-primary hover:text-primary hover:bg-primary/10"
                onClick={detectLocation}
                disabled={isLocating}
                type="button"
              >
                {isLocating ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <MapPin className="h-4 w-4 mr-2" />}
                Auto-Detect
              </Button>
            </div>
            <div className="relative" ref={dropdownRef}>
              <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input 
                id="location" 
                value={location}
                onChange={(e) => {
                  setLocation(e.target.value);
                  setShowSuggestions(true);
                  setLatitude(null);
                  setLongitude(null);
                }}
                onKeyDown={handleKeyDown}
                onFocus={() => {
                  if (location.trim().length > 2) setShowSuggestions(true);
                }}
                placeholder="E.g., 123 Main St, near the intersection" 
                className="pl-10" 
                autoComplete="off"
              />
              
              {/* Autocomplete Dropdown */}
              {showSuggestions && location.trim().length > 2 && (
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
                          <MapPin className="h-4 w-4 mt-0.5 shrink-0 opacity-50" />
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
            <p className="text-xs text-muted-foreground">
              We recommend letting your device detect your current location for accuracy.
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the issue in detail..."
              className="min-h-[120px]"
            />
          </div>
        </CardContent>
        <div className="flex justify-between border-t border-border/40 p-6">
          <Button variant="ghost" render={<Link href="/" />}>
            Cancel
          </Button>
          <Button 
            onClick={handleSubmit} 
            disabled={isSubmitting || !imageBase64}
            className="text-primary-foreground font-semibold px-8"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Analyzing...
              </>
            ) : (
              "Submit Report"
            )}
          </Button>
        </div>
      </Card>
    </div>
  );
}
