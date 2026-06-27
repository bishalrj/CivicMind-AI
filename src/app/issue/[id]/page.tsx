import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { MapPin, Clock, ArrowLeft, CheckCircle2, ShieldAlert, Zap, AlertTriangle, Bot, Activity, Wrench, ArrowDown, Sparkles } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import { notFound } from 'next/navigation';
import { LifecycleButtons } from '@/components/issue/VerificationButtons';
import { MiniMapWrapper } from '@/components/map/MiniMapWrapper';

function getSeverityColor(severity: string) {
  switch (severity) {
    case 'Critical': return 'bg-destructive/20 text-destructive border-destructive/50';
    case 'High': return 'bg-orange-500/20 text-orange-500 border-orange-500/50';
    case 'Medium': return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/50';
    default: return 'bg-muted text-muted-foreground border-border';
  }
}

export default async function IssueDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = await params;
  
  const { data: issue, error } = await supabase
    .from('issues')
    .select('*')
    .eq('id', resolvedParams.id)
    .single();

  if (error || !issue) {
    notFound();
  }
  
  // Fetch verify count
  const { count: verifyCount } = await supabase
    .from('verifications')
    .select('*', { count: 'exact', head: true })
    .eq('issue_id', resolvedParams.id)
    .eq('verification_type', 'verify');

  const timeAgo = new Date(issue.created_at).toLocaleString();
  
  // Determine timeline progress based on status
  const statuses = ['Reported', 'Verified', 'In Progress', 'Resolved'];
  const currentStatusIndex = statuses.indexOf(issue.status);
  
  return (
    <div className="container mx-auto px-4 py-8 max-w-5xl">
      <Button variant="ghost" className="mb-6 -ml-4" render={<Link href="/dashboard" />}>
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Dashboard
      </Button>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          {/* Header & Media */}
          <div>
            <div className="flex flex-wrap items-center gap-3 mb-4">
              <h1 className="text-3xl font-bold tracking-tight">{issue.category} Issue</h1>
              <Badge variant="outline" className="bg-primary/20 text-primary border-primary/50">{issue.status}</Badge>
            </div>
            
            <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground mb-6">
              <span className="flex items-center gap-1"><MapPin className="h-4 w-4" /> {issue.location}</span>
              <span className="flex items-center gap-1"><Clock className="h-4 w-4" /> Reported {timeAgo}</span>
              <span>ID: {issue.id}</span>
            </div>

            <div className="rounded-xl overflow-hidden border border-border relative h-[400px]">
              <Image 
                src={issue.image_url} 
                alt="Issue Media" 
                fill
                className="object-cover"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-4">
            <h2 className="text-xl font-semibold">Description</h2>
            <p className="text-muted-foreground leading-relaxed">
              {issue.description}
            </p>
          </div>

          {/* Action Section */}
          <Card className="border-primary/20 bg-primary/5">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <ShieldAlert className="h-5 w-5 text-primary" /> Issue Status & Actions
              </CardTitle>
              <CardDescription>
                {issue.status === 'Reported' && "Has this issue affected you? Verify it to increase priority."}
                {issue.status === 'Verified' && "This issue is verified and ready for municipal workers."}
                {issue.status === 'In Progress' && "Municipal workers are actively fixing this issue."}
                {issue.status === 'Resolved' && "This issue has been closed and fixed."}
              </CardDescription>
            </CardHeader>
            <CardContent>
              <LifecycleButtons issueId={issue.id} verifyCount={verifyCount || 0} status={issue.status} />
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Multi-Agent AI Pipeline Header */}
          <div className="flex items-center justify-between mb-2">
            <h3 className="text-lg font-bold flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-purple-500" />
              Multi-Agent Pipeline
            </h3>
            <Badge variant="outline" className="text-xs bg-purple-500/10 text-purple-500 border-purple-500/20">
              Powered by Google Gemini
            </Badge>
          </div>

          <div className="space-y-2 pb-4">
            {/* Visual Pipeline Step: Image Upload */}
            <div className="text-center text-sm font-medium text-muted-foreground border border-dashed border-border rounded-lg py-2 bg-muted/30">
              Image Upload
            </div>
            
            <div className="flex justify-center py-1">
              <ArrowDown className="h-4 w-4 text-muted-foreground/50" />
            </div>

            {/* Agent 1: Triage */}
            <Card className="border-blue-500/20 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-blue-500" />
              <CardHeader className="py-3 bg-blue-500/5">
                <CardTitle className="text-sm flex items-center justify-between">
                  <div className="flex items-center gap-2 text-blue-500">
                    <Bot className="h-4 w-4" /> Triage & Categorization
                  </div>
                  <Badge variant="outline" className="bg-blue-500/10 text-blue-500 border-blue-500/20 text-[10px]">Agent</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-3 pb-4 space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Category</p>
                    <Badge variant="secondary" className="font-normal">{issue.category}</Badge>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Reasoning</p>
                    <span className="text-xs font-medium text-foreground">Visual pattern match</span>
                  </div>
                </div>
                {issue.ai_summary && (
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">AI Summary</p>
                    <p className="text-xs leading-relaxed text-foreground/80">{issue.ai_summary.length > 80 ? `${issue.ai_summary.substring(0, 80)}...` : issue.ai_summary}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="flex justify-center py-1">
              <ArrowDown className="h-4 w-4 text-muted-foreground/50" />
            </div>

            {/* Agent 2: Risk */}
            <Card className="border-orange-500/20 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-orange-500" />
              <CardHeader className="py-3 bg-orange-500/5">
                <CardTitle className="text-sm flex items-center justify-between">
                  <div className="flex items-center gap-2 text-orange-500">
                    <Activity className="h-4 w-4" /> Public Safety Risk
                  </div>
                  <Badge variant="outline" className="bg-orange-500/10 text-orange-500 border-orange-500/20 text-[10px]">Agent</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-3 pb-4 space-y-3 text-sm">
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Severity</p>
                    <Badge variant="outline" className={`font-normal ${getSeverityColor(issue.severity)}`}>{issue.severity}</Badge>
                  </div>
                  {issue.urgency_score && (
                    <div>
                      <p className="text-xs text-muted-foreground mb-1">Urgency Score</p>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-orange-500">{issue.urgency_score}/100</span>
                        <div className="flex-1 h-1.5 bg-muted rounded-full overflow-hidden">
                          <div className="h-full bg-orange-500" style={{ width: `${issue.urgency_score}%` }} />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Safety Impact Assessment</p>
                  <p className="text-xs text-foreground/80">
                    {issue.automated_insights && issue.automated_insights.length > 0 
                      ? issue.automated_insights[0] 
                      : "Evaluated potential hazard to pedestrians and vehicles."}
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="flex justify-center py-1">
              <ArrowDown className="h-4 w-4 text-muted-foreground/50" />
            </div>

            {/* Agent 3: Action */}
            <Card className="border-green-500/20 shadow-sm relative overflow-hidden">
              <div className="absolute top-0 left-0 w-1 h-full bg-green-500" />
              <CardHeader className="py-3 bg-green-500/5">
                <CardTitle className="text-sm flex items-center justify-between">
                  <div className="flex items-center gap-2 text-green-500">
                    <Wrench className="h-4 w-4" /> Infrastructure Action
                  </div>
                  <Badge variant="outline" className="bg-green-500/10 text-green-500 border-green-500/20 text-[10px]">Agent</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-3 pb-4 space-y-3 text-sm">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Recommended Action</p>
                  <p className="text-xs font-medium text-foreground">
                    {issue.recommended_action || "Dispatch assessment team"}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Resolution Strategy</p>
                    <p className="text-xs text-foreground/80">
                      {issue.automated_insights && issue.automated_insights.length > 1 
                        ? issue.automated_insights[1]
                        : "Standard operating procedure"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">Priority</p>
                    <Badge variant="secondary" className="font-normal bg-green-500/10 text-green-500 hover:bg-green-500/20">{issue.severity} Priority</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            {issue.latitude && issue.longitude && (
              <div className="pt-4 mt-2 border-t border-border">
                <p className="text-sm font-medium mb-2">Location Map</p>
                <div className="h-[200px] w-full rounded-xl overflow-hidden border border-border">
                  <MiniMapWrapper lat={Number(issue.latitude)} lng={Number(issue.longitude)} />
                </div>
              </div>
            )}
          </div>

          {/* Timeline */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Status Timeline</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {[
                  { status: 'Issue Reported', time: timeAgo, done: currentStatusIndex >= 0, current: currentStatusIndex === 0 },
                  { status: 'Community Verified', time: currentStatusIndex >= 1 ? 'Updated' : 'Pending', done: currentStatusIndex >= 1, current: currentStatusIndex === 1 },
                  { status: 'In Progress (Assigned)', time: currentStatusIndex >= 2 ? 'Updated' : 'Pending', done: currentStatusIndex >= 2, current: currentStatusIndex === 2 },
                  { status: 'Issue Resolved', time: currentStatusIndex >= 3 ? (issue.resolved_at ? new Date(issue.resolved_at).toLocaleString() : 'Updated') : 'Pending', done: currentStatusIndex >= 3, current: currentStatusIndex === 3 },
                ].map((step, i) => (
                  <div key={i} className="flex gap-4">
                    <div className="flex flex-col items-center">
                      <div className={`w-3 h-3 rounded-full flex-shrink-0 ${step.current ? 'ring-4 ring-primary/30 bg-primary' : step.done ? 'bg-primary' : 'bg-muted border border-border'}`} />
                      {i !== 3 && <div className={`w-0.5 h-full mt-2 ${currentStatusIndex >= i + 1 ? 'bg-primary/50' : 'bg-muted'}`} />}
                    </div>
                    <div className="pb-6">
                      <p className={`text-sm font-medium ${step.current ? 'text-primary font-bold' : step.done ? 'text-foreground' : 'text-muted-foreground'}`}>
                        {step.status}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">{step.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
