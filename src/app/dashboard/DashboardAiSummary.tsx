"use client";

import React, { useState, useEffect } from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, RefreshCw, Loader2, AlertCircle } from 'lucide-react';
import { supabase } from '@/lib/supabase';

interface InsightItem {
  title: string;
  content: string;
}

export default function DashboardAiSummary() {
  const [insights, setInsights] = useState<InsightItem[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [source, setSource] = useState<string>("Standby Cache");
  const [hasLoadedInitial, setHasLoadedInitial] = useState<boolean>(false);

  // Load lightweight cached state on mount without blocking SSR
  useEffect(() => {
    let isMounted = true;
    async function fetchCachedSummary() {
      try {
        const { data } = await supabase
          .from('cached_insights')
          .select('insight_text, generated_at')
          .eq('id', 'latest')
          .maybeSingle();

        if (isMounted && data && Array.isArray(data.insight_text)) {
          const parsed: InsightItem[] = [];
          data.insight_text.forEach((item: string) => {
            if (typeof item === 'string' && item.includes('::::')) {
              const [key, ...rest] = item.split('::::');
              const val = rest.join('::::');
              if (key === 'TREND ANALYSIS' || key === 'PRIORITY RECOMMENDATION' || key === 'RISK FORECAST') {
                parsed.push({ title: key, content: val });
              }
            }
          });
          if (parsed.length > 0) {
            setInsights(parsed);
            setSource("Cached Telemetry");
          } else {
            setInsights([{ title: "MUNICIPAL BRIEFING", content: "AI Triage Engine ready. Click 'Generate Latest Trends' to run live Gemini synthesis on current city reports." }]);
          }
        } else if (isMounted) {
          setInsights([{ title: "MUNICIPAL BRIEFING", content: "AI Triage Engine ready. Click 'Generate Latest Trends' to run live Gemini synthesis on current city reports." }]);
        }
      } catch (err) {
        if (isMounted) {
          setInsights([{ title: "MUNICIPAL BRIEFING", content: "System operating in standby mode. Click 'Generate Latest Trends' to trigger real-time AI analysis." }]);
        }
      } finally {
        if (isMounted) setHasLoadedInitial(true);
      }
    }

    fetchCachedSummary();
    return () => { isMounted = false; };
  }, []);

  const handleGenerateTrends = async () => {
    setLoading(true);
    setError(null);
    try {
      // First fetch lightweight issue metadata to feed to insights engine
      const { data: issuesData, error: issuesErr } = await supabase
        .from('issues')
        .select('id, category, severity, status, location, urgency_score, created_at')
        .limit(50);

      if (issuesErr) throw issuesErr;

      const res = await fetch('/api/generate-insights', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ issues: issuesData || [], verifications: [] })
      });

      if (!res.ok) throw new Error("AI Service unavailable");
      const data = await res.json();

      if (data.success && Array.isArray(data.insights)) {
        const parsed: InsightItem[] = [];
        let src = "Gemini AI Studio";
        data.insights.forEach((item: string) => {
          if (typeof item === 'string' && item.includes('::::')) {
            const [key, ...rest] = item.split('::::');
            const val = rest.join('::::');
            if (key === 'SOURCE') src = val;
            else if (key !== 'DATA_VERSION') parsed.push({ title: key, content: val });
          }
        });
        setInsights(parsed.slice(0, 3)); // Display top 3 executive insights
        setSource(src);
      } else {
        throw new Error(data.error || "Failed to generate AI synthesis");
      }
    } catch (err: any) {
      console.error("AI Generation Error:", err);
      setError("AI Studio temporarily unreachable. Displaying cached municipal snapshot.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="mb-10 border-[#222222] bg-[#050505] overflow-hidden rounded-none shadow-none">
      <CardHeader className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#1f1f1f]">
        <div className="space-y-1">
          <CardTitle className="text-lg font-bold tracking-tight text-white flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary animate-pulse" />
            AI Executive Insights & Trends
          </CardTitle>
          <CardDescription className="text-xs font-mono text-[#888888]">
            Status: <span className="text-white">{source}</span> • Non-blocking fluid state
          </CardDescription>
        </div>
        <Button
          onClick={handleGenerateTrends}
          disabled={loading || !hasLoadedInitial}
          variant="outline"
          size="sm"
          className="border-[#333333] bg-[#111111] text-white hover:bg-primary hover:text-black font-mono text-xs uppercase rounded-none transition-colors shrink-0"
        >
          {loading ? (
            <>
              <Loader2 className="mr-2 h-3.5 w-3.5 animate-spin text-primary" />
              Synthesizing...
            </>
          ) : (
            <>
              <RefreshCw className="mr-2 h-3.5 w-3.5 text-primary" />
              Generate Latest Trends
            </>
          )}
        </Button>
      </CardHeader>
      <CardContent className="pt-6">
        {error && (
          <div className="p-3 mb-4 bg-yellow-500/10 border border-yellow-500/20 text-yellow-500 text-xs font-mono flex items-center gap-2">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {!hasLoadedInitial ? (
          <div className="space-y-3 py-2 animate-pulse">
            <div className="h-4 bg-[#111111] rounded w-3/4" />
            <div className="h-4 bg-[#111111] rounded w-1/2" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {insights.map((item, idx) => (
              <div key={idx} className="p-4 bg-[#0a0a0a] border border-[#1a1a1a] flex flex-col justify-between">
                <div>
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-primary mb-2 flex items-center gap-1.5">
                    <span>■</span> {item.title}
                  </div>
                  <p className="text-xs text-white/80 leading-relaxed line-clamp-4 font-sans">
                    {item.content}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
