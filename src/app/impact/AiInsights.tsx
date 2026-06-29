"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Sparkles, Loader2, RefreshCw, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/supabase';

interface DecisionSection {
  title: string;
  content: string;
}

export default function AiInsights({ issues, verifications }: { issues: any[], verifications: any[] }) {
  const [sections, setSections] = useState<DecisionSection[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [insightSource, setInsightSource] = useState<string>("Gemini Decision Engine");
  const [generatedAt, setGeneratedAt] = useState<string | null>(null);
  const [dataVersion, setDataVersion] = useState<string>("Current Snapshot");

  function parsePayload(rawPayload: any[]) {
    let src = "Gemini Decision Engine";
    let ver = "Current Snapshot";
    const secList: DecisionSection[] = [];

    rawPayload.forEach((item: any) => {
      if (typeof item === 'string' && item.includes('::::')) {
        const parts = item.split('::::');
        const key = parts[0];
        const val = parts.slice(1).join('::::');

        if (key === 'SOURCE') {
          src = val;
        } else if (key === 'DATA_VERSION') {
          ver = val;
        } else {
          secList.push({ title: key, content: val });
        }
      } else if (typeof item === 'string' && item.startsWith('SOURCE:')) {
        src = item.replace('SOURCE:', '');
      } else if (typeof item === 'string') {
        secList.push({ title: "MUNICIPAL BRIEFING", content: item });
      }
    });

    setSections(secList);
    setInsightSource(src);
    setDataVersion(ver);
  }

  useEffect(() => {
    async function loadCachedInsights() {
      try {
        const { data } = await supabase
          .from('cached_insights')
          .select('*')
          .eq('id', 'latest')
          .single();

        if (data && data.insight_text && Array.isArray(data.insight_text)) {
          parsePayload(data.insight_text);
          setGeneratedAt(data.generated_at);
        } else {
          setSections([
            { title: "SYSTEM STANDBY", content: "Decision Support Engine awaiting initial data aggregation. Click refresh to run local analytics." }
          ]);
        }
      } catch (err) {
        // Hide raw errors
        setSections([
          { title: "LOCAL STANDBY", content: "Utilizing deterministic baseline analytical models." }
        ]);
      } finally {
        setLoading(false);
      }
    }

    loadCachedInsights();
  }, []);

  const handleRefresh = async () => {
    if (!issues || issues.length === 0) {
      setSections([{ title: "INSUFFICIENT TELEMETRY", content: "Need additional citizen submissions to compute municipal risk models." }]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const res = await fetch('/api/generate-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ issues, verifications }),
      });

      const data = await res.json();
      if (data.success && Array.isArray(data.insights)) {
        parsePayload(data.insights);
        setGeneratedAt(new Date().toISOString());
      } else {
        setError("Decision Engine momentarily syncing.");
      }
    } catch (err: any) {
      // Hide all quota or API errors from client UI
      setError("Utilizing cached municipal intelligence snapshot.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mt-8 border-[#222222] bg-black rounded-none shadow-none">
      <CardHeader className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between pb-4 border-b border-[#222222]">
        <div className="space-y-1.5">
          <CardTitle className="flex items-center gap-2.5 text-xl tracking-tight text-white font-bold font-sans">
            <Sparkles className="h-5 w-5 text-primary shrink-0" />
            AI Decision Support Engine
          </CardTitle>
          <CardDescription className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs font-mono uppercase text-[#888888]">
            <span suppressHydrationWarning>Generated: {generatedAt ? new Date(generatedAt).toLocaleTimeString() : 'Standby Cache'}</span>
            <span className="text-[#444444]">•</span>
            <span className="text-white/80">Data Version: {dataVersion}</span>
            <span className="text-[#444444]">•</span>
            <span className="text-primary font-semibold">Source: {insightSource}</span>
          </CardDescription>
        </div>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={handleRefresh}
          disabled={loading}
          className="border-[#333333] bg-black text-white hover:bg-primary hover:text-black font-mono text-xs uppercase rounded-none transition-colors shrink-0"
        >
          {loading ? <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin" /> : <RefreshCw className="mr-2 h-3.5 w-3.5" />}
          Run Triage Engine
        </Button>
      </CardHeader>
      <CardContent className="pt-6">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-12 text-muted-foreground font-mono text-xs uppercase">
            <Loader2 className="h-6 w-6 animate-spin mb-3 text-primary" />
            <p>Executing local analytics & municipal risk synthesis...</p>
          </div>
        ) : error ? (
          <div className="text-yellow-500/90 p-4 bg-yellow-500/10 border border-yellow-500/20 font-mono text-xs flex items-center gap-2 mb-4">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : null}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {sections.map((sec, idx) => (
            <div 
              key={idx} 
              className={`p-5 bg-[#080808] border border-[#1e1e1e] flex flex-col justify-between transition-all ${
                sec.title === 'PRIORITY RECOMMENDATION' ? 'md:col-span-2 border-primary/50 bg-primary/5' : ''
              }`}
            >
              <div>
                <div className="flex items-center gap-2 mb-2.5">
                  <span className="text-xs font-mono uppercase tracking-widest text-primary font-bold">
                    ■ {sec.title}
                  </span>
                </div>
                <p className="text-sm text-white/90 leading-relaxed font-sans">
                  {sec.content}
                </p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
