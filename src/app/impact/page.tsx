import { supabase } from '@/lib/supabase';
import dynamic from 'next/dynamic';
import { Loader2, BarChart3, CheckCircle2, AlertTriangle, AlertCircle, TrendingUp, ThumbsUp } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { KpiCard } from '@/components/ui/kpi-card';

const ImpactCharts = dynamic(() => import('./ImpactCharts').then(mod => mod.ImpactCharts), {
  loading: () => <div className="h-[300px] w-full flex items-center justify-center bg-muted rounded-xl"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>
});

const AiInsights = dynamic(() => import('./AiInsights'), {
  loading: () => <div className="p-8 mt-8 border border-[#222222] bg-black text-muted-foreground flex items-center justify-center"><Loader2 className="h-6 w-6 animate-spin text-primary mr-2" /><span>Loading Decision Engine UI...</span></div>
});

export const revalidate = 30;

export default async function ImpactPage() {
  const [{ data: issues }, { data: verifications }] = await Promise.all([
    supabase.from('issues').select('id, status, urgency_score, category, severity, location, created_at'),
    supabase.from('verifications').select('id')
  ]);

  const totalIssues = issues?.length || 0;
  const reportedIssues = issues?.filter(i => i.status === 'Reported').length || 0;
  const verifiedIssues = issues?.filter(i => i.status === 'Verified').length || 0;
  const resolvedIssues = issues?.filter(i => i.status === 'Resolved').length || 0;
  
  const avgUrgency = issues?.length 
    ? (issues.reduce((acc, curr) => acc + (Number(curr.urgency_score) || 0), 0) / totalIssues).toFixed(1)
    : '0';
    
  const totalVerifications = verifications?.length || 0;

  return (
    <div className="container mx-auto px-4 py-8 max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold tracking-tight">Community Impact</h1>
        <p className="text-muted-foreground mt-2">
          Real-time analytics and statistics powered by civic data.
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mb-8">
        <KpiCard
          title="Total Issues"
          value={totalIssues}
          label="All submitted"
          icon={<BarChart3 className="h-4 w-4 text-muted-foreground" />}
        />
        <KpiCard
          title="Reported"
          value={reportedIssues}
          label="Awaiting review"
          icon={<AlertCircle className="h-4 w-4 text-blue-500" />}
        />
        <KpiCard
          title="Verified"
          value={verifiedIssues}
          label="Community backed"
          icon={<CheckCircle2 className="h-4 w-4 text-purple-500" />}
        />
        <KpiCard
          title="Resolved"
          value={resolvedIssues}
          label="Successfully fixed"
          icon={<CheckCircle2 className="h-4 w-4 text-green-500" />}
        />
        <KpiCard
          title="Avg Urgency"
          value={`${avgUrgency}`}
          label="Out of 100 max"
          icon={<AlertTriangle className="h-4 w-4 text-orange-500" />}
        />
        <KpiCard
          title="Verifications"
          value={totalVerifications}
          label="Total actions"
          icon={<ThumbsUp className="h-4 w-4 text-primary" />}
        />
      </div>

      <ImpactCharts issues={issues || []} />
      <AiInsights issues={issues || []} verifications={verifications || []} />
    </div>
  );
}
