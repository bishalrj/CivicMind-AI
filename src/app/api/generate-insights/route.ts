import { NextResponse } from 'next/server';
import { ai, DEFAULT_GEMINI_MODEL } from '@/lib/gemini';
import { supabase } from '@/lib/supabase';

// PHASE 1 — LOCAL ANALYTICS ENGINE
function computeLocalAnalytics(issues: any[], verifications: any[]) {
  const now = new Date();
  const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000);
  const sevenDaysAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
  const thirtyDaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  const totalReports = issues.length;
  const resolvedIssues = issues.filter(i => i.status === 'Resolved');
  const totalResolved = resolvedIssues.length;
  const resolutionRate = totalReports > 0 ? Math.round((totalResolved / totalReports) * 100) : 0;

  let verifiedIssuesCount = issues.filter(i => (i.verifications?.length || 0) > 0 || i.status === 'Verified').length;
  const totalVerificationsCount = verifications?.length || verifiedIssuesCount;
  const verificationRate = totalReports > 0 ? Math.round((Math.min(totalReports, totalVerificationsCount) / totalReports) * 100) : 0;

  const totalUrgency = issues.reduce((sum, i) => sum + (Number(i.urgency_score) || 0), 0);
  const averageUrgency = totalReports > 0 ? (totalUrgency / totalReports).toFixed(1) : '0';

  // Category distribution
  const categoryDist: Record<string, number> = {};
  issues.forEach(i => {
    const cat = i.category || 'General';
    categoryDist[cat] = (categoryDist[cat] || 0) + 1;
  });
  const mostCommonCategory = Object.entries(categoryDist).sort((a, b) => b[1] - a[1])[0]?.[0] || 'None';

  // Location stats & severity weights
  const locationDist: Record<string, number> = {};
  const locationSeverity: Record<string, number> = {};
  issues.forEach(i => {
    const loc = i.location || 'Municipal Core';
    locationDist[loc] = (locationDist[loc] || 0) + 1;
    const sevWeight = i.severity === 'Critical' ? 4 : i.severity === 'High' ? 3 : i.severity === 'Medium' ? 2 : 1;
    locationSeverity[loc] = (locationSeverity[loc] || 0) + sevWeight;
  });
  const mostReportedLocation = Object.entries(locationDist).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Municipal Core';
  const highestSeverityLocation = Object.entries(locationSeverity).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Municipal Core';

  // Time-based reports
  const reportsLast24h = issues.filter(i => i.created_at && new Date(i.created_at) >= oneDayAgo).length;
  const reportsLast7d = issues.filter(i => i.created_at && new Date(i.created_at) >= sevenDaysAgo).length;
  const reportsThisMonth = issues.filter(i => i.created_at && new Date(i.created_at) >= thirtyDaysAgo).length;

  // Severity distribution
  const severityDist: Record<string, number> = {};
  issues.forEach(i => {
    const sev = i.severity || 'Low';
    severityDist[sev] = (severityDist[sev] || 0) + 1;
  });

  // Trends & growth markers
  const weeklyTrend = reportsLast7d > 0 ? `+${reportsLast7d} reports logged in last 7 days` : 'Baseline stable';
  const monthlyTrend = reportsThisMonth > 0 ? `+${reportsThisMonth} reports logged this month` : 'Baseline stable';
  const verificationGrowth = totalVerificationsCount > 0 ? `${totalVerificationsCount} active citizen validations` : 'Emerging participation';
  const resolutionGrowth = totalResolved > 0 ? `${resolutionRate}% municipal closure rate` : 'Initial triage phase';

  // Unique data state signature for Smart Caching
  const dataVersion = `snapshot_${totalReports}_${totalResolved}_${totalVerificationsCount}_${mostCommonCategory}_${Math.round(Number(averageUrgency))}`;

  return {
    totalReports,
    totalResolved,
    resolutionRate: `${resolutionRate}%`,
    verificationRate: `${verificationRate}%`,
    averageUrgency,
    mostCommonCategory,
    mostReportedLocation,
    highestSeverityLocation,
    reportsLast24h,
    reportsLast7d,
    reportsThisMonth,
    weeklyTrend,
    monthlyTrend,
    categoryDistribution: categoryDist,
    severityDistribution: severityDist,
    verificationGrowth,
    resolutionGrowth,
    dataVersion
  };
}

// PHASE 3 — DETERMINISTIC DECISION SUPPORT FALLBACK
function generateDeterministicDecisionSupport(analytics: any): string[] {
  return [
    `TREND ANALYSIS::::${analytics.mostCommonCategory} infrastructure challenges represent the primary volume of citizen submissions, with geographic clustering centered in ${analytics.mostReportedLocation}.`,
    `PRIORITY RECOMMENDATION::::Deploy municipal rapid-response engineering teams to ${analytics.highestSeverityLocation} immediately to address sustained high-severity incident densities.`,
    `RISK FORECAST::::Unaddressed structural hazards in ${analytics.highestSeverityLocation} risk accelerated degradation and secondary public safety risks during peak transit hours.`,
    `COMMUNITY HEALTH::::Crowdsourced civic verification remains reliable at a ${analytics.verificationRate} participation rate, confirming high community trust in reported incidents.`,
    `PREVENTIVE ACTION::::Schedule preventive maintenance sweeps across major ${analytics.mostCommonCategory.toLowerCase()} arterial sectors before localized defects compound.`,
    `DATA_VERSION::::${analytics.dataVersion}`,
    `SOURCE::::Local Decision Engine`
  ];
}

export async function POST(req: Request) {
  try {
    const { issues, verifications } = await req.json();

    if (!issues || !Array.isArray(issues)) {
      return NextResponse.json({ success: false, error: "Issues array is required" }, { status: 400 });
    }

    // 1. Compute aggregated analytics locally
    const analytics = computeLocalAnalytics(issues, verifications);

    // 2. PHASE 5 — SMART CACHING CHECK
    try {
      const { data: cached } = await supabase
        .from('cached_insights')
        .select('*')
        .eq('id', 'latest')
        .single();

      if (cached && Array.isArray(cached.insight_text)) {
        const hasSameVersion = cached.insight_text.some((item: string) => 
          typeof item === 'string' && item === `DATA_VERSION::::${analytics.dataVersion}`
        );
        if (hasSameVersion) {
          return NextResponse.json({ success: true, insights: cached.insight_text, cached: true });
        }
      }
    } catch (cacheErr) {
      // Proceed to generation if cache read misses
    }

    // 3. PHASE 2 & 4 — SMART GEMINI PROMPT & TOKEN OPTIMIZATION
    // Send ONLY compact aggregated summary metrics (~150 tokens vs ~3000 tokens raw)
    const prompt = `You are an Urban Infrastructure Intelligence Officer advising municipal authorities.
Using ONLY the provided aggregated analytics:
1. Identify emerging infrastructure trends.
2. Predict risks likely to increase over the coming days.
3. Recommend where city resources should be deployed first.
4. Highlight unusual community behaviour.
5. Identify infrastructure categories requiring immediate attention.
6. Suggest one preventive action.
7. Keep every insight concise and strategic.

Never repeat raw statistics already visible on the dashboard. Do not restate basic percentages unless critical for municipal triage rationale. Write strictly like an executive advisor, not a reporter.

Aggregated Municipal Analytics:
${JSON.stringify({
  total_reports: analytics.totalReports,
  resolution_rate: analytics.resolutionRate,
  verification_rate: analytics.verificationRate,
  avg_urgency: analytics.averageUrgency,
  dominant_category: analytics.mostCommonCategory,
  most_reported_zone: analytics.mostReportedLocation,
  highest_severity_zone: analytics.highestSeverityLocation,
  recent_24h_reports: analytics.reportsLast24h,
  weekly_trend: analytics.weeklyTrend,
  category_breakdown: analytics.categoryDistribution,
  severity_breakdown: analytics.severityDistribution
})}

Respond ONLY with a valid JSON array containing exactly 5 objects formatted exactly as:
[
  { "section": "TREND ANALYSIS", "text": "Strategic observation on dominant infrastructure patterns..." },
  { "section": "PRIORITY RECOMMENDATION", "text": "Exact operational directive on where resources should deploy first..." },
  { "section": "RISK FORECAST", "text": "Predictive warning of compounding risks over coming days..." },
  { "section": "COMMUNITY HEALTH", "text": "Evaluation of citizen verification behavior and crowdsourced reliability..." },
  { "section": "PREVENTIVE ACTION", "text": "Specific proactive intervention to prevent future failures..." }
]`;

    try {
      const response = await ai.models.generateContent({
        model: DEFAULT_GEMINI_MODEL,
        contents: [prompt],
        config: {
          responseMimeType: "application/json",
          temperature: 0.3,
        }
      });

      const resultText = response.text;
      if (!resultText) throw new Error("Empty response from Gemini Engine");

      const cleanedText = resultText.replace(/```(?:json)?/g, "").trim();
      const parsedAi = JSON.parse(cleanedText);

      if (!Array.isArray(parsedAi) || parsedAi.length < 5) {
        throw new Error("Invalid structure returned by Gemini");
      }

      // Format for Postgres text[] / jsonb compatibility
      const formattedInsights = [
        `TREND ANALYSIS::::${parsedAi[0].text || parsedAi[0].content || parsedAi[0].insight || ""}`,
        `PRIORITY RECOMMENDATION::::${parsedAi[1].text || parsedAi[1].content || parsedAi[1].insight || ""}`,
        `RISK FORECAST::::${parsedAi[2].text || parsedAi[2].content || parsedAi[2].insight || ""}`,
        `COMMUNITY HEALTH::::${parsedAi[3].text || parsedAi[3].content || parsedAi[3].insight || ""}`,
        `PREVENTIVE ACTION::::${parsedAi[4].text || parsedAi[4].content || parsedAi[4].insight || ""}`,
        `DATA_VERSION::::${analytics.dataVersion}`,
        `SOURCE::::Gemini Decision Engine`
      ];

      await supabase.from('cached_insights').upsert({
        id: 'latest',
        insight_text: formattedInsights,
        generated_at: new Date().toISOString()
      });

      return NextResponse.json({ success: true, insights: formattedInsights });
    } catch (geminiErr) {
      console.error("Gemini Reasoning Engine unavailable, using local analytical engine:", geminiErr);
      const fallbackInsights = generateDeterministicDecisionSupport(analytics);

      await supabase.from('cached_insights').upsert({
        id: 'latest',
        insight_text: fallbackInsights,
        generated_at: new Date().toISOString()
      });

      return NextResponse.json({ success: true, insights: fallbackInsights });
    }
  } catch (err) {
    // Hide quota or systemic errors from client UI
    return NextResponse.json({ success: false, error: "Decision Support Engine momentarily syncing." }, { status: 500 });
  }
}
