import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Trophy, Star, TrendingUp, Award, Shield, AlertCircle, ThumbsUp } from 'lucide-react';
import { supabase } from '@/lib/supabase';

function getBadge(points: number) {
  if (points >= 250) return { name: "City Guardian", color: "bg-yellow-500/20 text-yellow-500 border-yellow-500/50", next: null, min: 250 };
  if (points >= 100) return { name: "Civic Champion", color: "bg-purple-500/20 text-purple-500 border-purple-500/50", next: 250, min: 100 };
  if (points >= 50) return { name: "Community Helper", color: "bg-blue-500/20 text-blue-500 border-blue-500/50", next: 100, min: 50 };
  if (points >= 10) return { name: "Civic Starter", color: "bg-green-500/20 text-green-500 border-green-500/50", next: 50, min: 10 };
  return { name: "Civic Visitor", color: "bg-muted text-muted-foreground border-border", next: 10, min: 0 };
}

export const revalidate = 30;

export default async function LeaderboardPage() {
  const [{ data: statsRow, error: statsError }, { data: issues }] = await Promise.all([
    supabase
      .from('community_stats')
      .select('*')
      .limit(1)
      .maybeSingle(),
    supabase
      .from('issues')
      .select('id, status, verifications(verification_type)')
  ]);

  const displayIssues = issues || [];
  
  let calcReports = displayIssues.length;
  let calcResolved = 0;
  let calcVerifications = 0;

  displayIssues.forEach((issue: any) => {
    if (issue.status === 'Resolved') calcResolved++;
    if (issue.verifications) {
      calcVerifications += issue.verifications.filter((v: any) => v.verification_type === 'verify').length;
    }
  });

  let calcPoints = (calcReports * 10) + (calcVerifications * 5) + (calcResolved * 20);

  const stats = (statsRow && statsRow.total_reports > 0) 
    ? statsRow 
    : { total_points: calcPoints, total_reports: calcReports, total_verifications: calcVerifications };

  console.log("--- LEADERBOARD STATS AUDIT ---");
  console.log("Stats Error (if any):", statsError);
  console.log("Calculated Total Points:", calcPoints);
  console.log("Final Stats Used:", stats);
  console.log("-------------------------------");

  const badge = getBadge(stats.total_points);

  const progressPercentage = badge.next 
    ? ((stats.total_points - badge.min) / (badge.next - badge.min)) * 100 
    : 100;

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-extrabold tracking-tight mb-4 flex items-center justify-center gap-3">
          <Trophy className="h-10 w-10 text-primary" /> Community Impact
        </h1>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Tracking the collective civic achievements of our city's residents.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-12">
        <Card className="md:col-span-2">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-white flex items-center gap-2">
              <Star className="h-4 w-4 text-white" /> Total Points
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-5xl font-black mb-2 text-white">{stats.total_points}</div>
            <p className="text-sm text-white font-medium">Community Impact Score</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <AlertCircle className="h-4 w-4 text-primary" /> Total Reports
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{stats.total_reports}</div>
            <p className="text-sm mt-1 text-muted-foreground">+10 pts each</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
              <ThumbsUp className="h-4 w-4 text-purple-500" /> Verifications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{stats.total_verifications}</div>
            <p className="text-sm mt-1 text-muted-foreground">+5 pts each</p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-primary/20 bg-primary/5">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-primary" /> Current Community Badge
          </CardTitle>
          <CardDescription>Achieve higher tiers collectively by reporting and verifying local issues.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col md:flex-row items-center gap-8 p-6 bg-background rounded-xl border border-border">
            <div className="flex flex-col items-center justify-center shrink-0">
              <Award className="h-24 w-24 text-primary mb-4" />
              <Badge variant="outline" className={`text-lg px-4 py-1.5 ${badge.color}`}>
                {badge.name}
              </Badge>
            </div>
            
            <div className="flex-1 w-full space-y-4">
              <div className="flex justify-between items-end">
                <div>
                  <h3 className="text-xl font-bold tracking-tight">Community Progress</h3>
                  <p className="text-sm text-muted-foreground">
                    {badge.next 
                      ? `${badge.next - stats.total_points} points until the next tier.` 
                      : 'Highest tier achieved!'}
                  </p>
                </div>
                <div className="text-right">
                  <span className="font-bold text-2xl">{stats.total_points}</span>
                  {badge.next && <span className="text-muted-foreground"> / {badge.next} pts</span>}
                </div>
              </div>

              <div className="h-4 w-full bg-muted rounded-full overflow-hidden border border-border/50">
                <div 
                  className="h-full bg-primary transition-all duration-1000 ease-out" 
                  style={{ width: `${progressPercentage}%` }} 
                />
              </div>

              {badge.next && (
                <div className="text-xs font-medium text-right text-muted-foreground">
                  Next Tier: {getBadge(badge.next).name}
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
