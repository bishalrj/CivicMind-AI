export const revalidate = 30;

import { Suspense } from 'react';
import DashboardTabs from './DashboardTabs';
import DashboardAiSummary from './DashboardAiSummary';
import { KpiCard } from '@/components/ui/kpi-card';
import { Button } from '@/components/ui/button';
import { AlertCircle, ThumbsUp, CheckCircle, Award, AlertTriangle } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';

function getBadge(points: number) {
  if (points >= 250) return { name: "City Guardian", color: "bg-yellow-500/20 text-yellow-500 border-yellow-500/50" };
  if (points >= 100) return { name: "Civic Champion", color: "bg-purple-500/20 text-purple-500 border-purple-500/50" };
  if (points >= 50) return { name: "Community Helper", color: "bg-blue-500/20 text-blue-500 border-blue-500/50" };
  if (points >= 10) return { name: "Civic Starter", color: "bg-green-500/20 text-green-500 border-green-500/50" };
  return { name: "Civic Visitor", color: "bg-muted text-muted-foreground border-border" };
}

function KpiSkeleton() {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="border border-[#222222] bg-[#000000] p-6 flex flex-col justify-between h-[150px] w-full animate-pulse rounded-none">
          <div className="h-3 w-24 bg-[#1a1a1a] rounded mb-4" />
          <div className="space-y-2 mt-auto pt-4">
            <div className="h-8 w-16 bg-[#222222] rounded" />
            <div className="h-3 w-20 bg-[#1a1a1a] rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}

function FeedSkeleton() {
  return (
    <div className="w-full py-4">
      <div className="flex gap-2 mb-6">
        <div className="h-10 w-32 bg-[#111111] rounded animate-pulse" />
        <div className="h-10 w-24 bg-[#111111] rounded animate-pulse" />
        <div className="h-10 w-28 bg-[#111111] rounded animate-pulse" />
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {[1, 2, 3, 4].map(n => (
          <div key={n} className="h-48 rounded-xl border border-[#222222] bg-black/50 animate-pulse p-6 flex flex-col justify-between">
            <div className="h-6 bg-[#222222] rounded w-1/3 mb-4" />
            <div className="h-12 bg-[#222222] rounded w-full mb-4" />
            <div className="h-4 bg-[#222222] rounded w-2/3" />
          </div>
        ))}
      </div>
    </div>
  );
}

async function DashboardKpis() {
  try {
    const statsPromise = supabase
      .from('community_stats')
      .select('*')
      .limit(1)
      .maybeSingle();

    const resolvedPromise = supabase
      .from('issues')
      .select('*', { count: 'exact', head: true })
      .eq('status', 'Resolved');

    const verificationsHeadPromise = supabase
      .from('verifications')
      .select('*', { count: 'exact', head: true })
      .eq('verification_type', 'verify');

    const totalHeadPromise = supabase
      .from('issues')
      .select('*', { count: 'exact', head: true });

    const [statsRes, resolvedRes, verificationsRes, totalRes] = await Promise.all([
      statsPromise,
      resolvedPromise,
      verificationsHeadPromise,
      totalHeadPromise
    ]);

    if (statsRes.error && statsRes.error.code !== 'PGRST116') {
      console.warn("Community stats fetch error:", statsRes.error);
    }

    const statsRow = statsRes.data;
    const totalReports = (statsRow && statsRow.total_reports > 0) ? statsRow.total_reports : (totalRes.count || 0);
    const totalVerifications = (statsRow && statsRow.total_verifications > 0) ? statsRow.total_verifications : (verificationsRes.count || 0);
    const resolvedCount = resolvedRes.count || 0;
    const totalPoints = (statsRow && statsRow.total_points > 0) ? statsRow.total_points : ((totalReports * 10) + (totalVerifications * 5) + (resolvedCount * 20));

    const badge = getBadge(totalPoints);

    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <KpiCard
          title="Total Reports"
          value={totalReports}
          label="Issues reported"
          icon={<AlertCircle className="h-4 w-4 text-primary" />}
        />
        <KpiCard
          title="Total Verifications"
          value={totalVerifications}
          label="Community votes"
          icon={<ThumbsUp className="h-4 w-4 text-purple-500" />}
        />
        <KpiCard
          title="Resolved"
          value={resolvedCount}
          label="Fixed by city"
          icon={<CheckCircle className="h-4 w-4 text-green-500" />}
        />
        <KpiCard
          title="Community Impact"
          value={totalPoints}
          label={`${badge.name} Badge`}
          icon={<Award className="h-4 w-4 text-yellow-500" />}
          className="border-primary/50 bg-primary/5"
        />
      </div>
    );
  } catch (error) {
    console.error("DashboardKpis fault tolerance fallback triggered:", error);
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <KpiCard title="Total Reports" value="---" label="Syncing telemetry" icon={<AlertTriangle className="h-4 w-4 text-yellow-500" />} />
        <KpiCard title="Total Verifications" value="---" label="Syncing telemetry" icon={<AlertTriangle className="h-4 w-4 text-yellow-500" />} />
        <KpiCard title="Resolved" value="---" label="Syncing telemetry" icon={<AlertTriangle className="h-4 w-4 text-yellow-500" />} />
        <KpiCard title="Community Impact" value="---" label="Syncing telemetry" icon={<AlertTriangle className="h-4 w-4 text-yellow-500" />} />
      </div>
    );
  }
}

async function DashboardIssueFeed() {
  try {
    // Strictly select lightweight metadata columns (id, category/title, status, severity, coordinates, image_url).
    // Omit heavy description text blocks, ai_summary, and historical logs to guarantee unblocked rapid resolution.
    const issuesPromise = supabase
      .from('issues')
      .select('id, category, severity, status, location, latitude, longitude, created_at, image_url')
      .order('created_at', { ascending: false });

    const verificationsPromise = supabase
      .from('verifications')
      .select('issue_id, verification_type');

    const [{ data: rawIssues, error: issuesError }, { data: rawVerifications, error: verificationsError }] = await Promise.all([
      issuesPromise,
      verificationsPromise
    ]);

    if (issuesError) throw issuesError;
    if (verificationsError && verificationsError.code !== 'PGRST116') {
      console.warn("Verifications query warning:", verificationsError);
    }

    const verificationsCountMap: Record<string, number> = {};
    (rawVerifications || []).forEach((v: any) => {
      if (v.verification_type === 'verify' && v.issue_id) {
        verificationsCountMap[v.issue_id] = (verificationsCountMap[v.issue_id] || 0) + 1;
      }
    });

    const displayIssues = (rawIssues || []).map((issue: any) => ({
      ...issue,
      verifyCount: verificationsCountMap[issue.id] || 0
    }));

    return <DashboardTabs issues={displayIssues} />;
  } catch (error) {
    console.error("DashboardIssueFeed fault tolerance fallback triggered:", error);
    return (
      <div className="w-full p-8 border border-destructive/30 bg-destructive/10 rounded-xl flex flex-col items-center justify-center text-center my-6">
        <AlertTriangle className="h-10 w-10 text-destructive mb-4 animate-pulse" />
        <h3 className="text-lg font-bold text-white mb-2">Telemetry Feed Temporarily Unavailable</h3>
        <p className="text-sm text-muted-foreground max-w-md mb-4">
          We encountered a network timeout or delay connecting to the community incident repository. Please verify your connection or retry shortly.
        </p>
      </div>
    );
  }
}

export default function DashboardPage() {
  // Synchronous page shell returns instantly, ensuring unblocked cold-start SSR
  return (
    <div className="container mx-auto px-4 py-12 max-w-7xl">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">City Dashboard</h1>
          <p className="text-muted-foreground mt-2">
            Overview of reported issues and resolution progress.
          </p>
        </div>
        <Button render={<Link href="/report" />} className="text-primary-foreground font-semibold">
          New Report
        </Button>
      </div>

      {/* 1. Isolate Heavy Component Rendering (KPIs) in Suspense boundary */}
      <Suspense fallback={<KpiSkeleton />}>
        <DashboardKpis />
      </Suspense>

      {/* 3. User-triggered fluid state for AI Insights (Non-blocking client component) */}
      <DashboardAiSummary />

      {/* 1 & 2. Lightweight Supabase Issue Grid isolated in Suspense boundary */}
      <Suspense fallback={<FeedSkeleton />}>
        <DashboardIssueFeed />
      </Suspense>
    </div>
  );
}
