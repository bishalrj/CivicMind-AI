import Link from 'next/link';
import { supabase } from '@/lib/supabase';

export const revalidate = 30;

export default async function Home() {
  const [{ count: totalIssuesCount, data: issues }, { count: totalVerificationsCount }] = await Promise.all([
    supabase.from('issues').select('status', { count: 'exact' }),
    supabase.from('verifications').select('*', { count: 'exact', head: true })
  ]);

  const totalIssues = totalIssuesCount || issues?.length || 0;
  const totalVerifications = totalVerificationsCount || 0;
  
  const activeCases = issues?.filter(i => ['Reported', 'Verified', 'In Progress'].includes(i.status)).length || 0;

  return (
    <div className="flex flex-col w-full bg-[#000000] text-white overflow-hidden">
      {/* Hero Section */}
      <section className="max-w-[1200px] mx-auto px-6 min-h-[85vh] flex flex-col justify-center py-20">
        <div className="grid grid-cols-12 gap-6 items-center">
          <div className="col-span-12 md:col-span-10 lg:col-span-8">
            <div className="border border-[#222222] inline-block px-3 py-1 mb-6 text-xs uppercase tracking-widest text-[#888888] font-mono">
              AI-Powered Civic Intelligence
            </div>
            <h1 className="text-5xl sm:text-6xl md:text-7xl font-bold tracking-tighter uppercase mb-8 leading-[1.05] text-white">
              AI for Better <br />
              <span className="text-[#888888]">Urban Governance.</span>
            </h1>
            <p className="text-base sm:text-lg text-[#888888] max-w-xl mb-4 opacity-90 leading-relaxed font-normal">
              CivicMind AI transforms citizen reports into actionable civic intelligence. Using Google Gemini, geo-location, community verification, and predictive analytics, the platform helps identify, prioritize, and track infrastructure issues across modern cities.
            </p>
            <p className="text-base sm:text-lg text-[#888888] max-w-xl mb-10 opacity-90 leading-relaxed font-normal">
              From potholes and damaged roads to public safety concerns and sanitation issues, CivicMind AI empowers communities and decision-makers with real-time visibility and AI-driven insights.
            </p>
            <div className="flex flex-col sm:flex-row items-center gap-4 mb-8">
              <Link
                href="/report"
                className="bg-white text-black px-10 py-4 text-xs uppercase tracking-widest hover:bg-[#cccccc] transition-colors font-bold w-full sm:w-auto text-center"
              >
                Report Issue
              </Link>
              <Link
                href="/dashboard"
                className="border border-[#222222] text-white px-10 py-4 text-xs uppercase tracking-widest hover:border-white transition-colors font-bold w-full sm:w-auto text-center"
              >
                System Status
              </Link>
            </div>
            <div className="text-[11px] text-[#666666] tracking-wider uppercase font-mono">
              Powered by Google AI Studio | Google Gemini | Supabase | OpenStreetMap
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Visualization */}
      <section className="max-w-[1200px] mx-auto px-6 mb-32 w-full">
        <div
          className="h-[450px] sm:h-[500px] w-full relative overflow-hidden ghost-border bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/cityscape.png')" }}
        >
          <div className="absolute inset-0 bg-gradient-to-t from-[#000000] via-[#000000]/60 to-transparent"></div>
          
          {/* Floating Stats Layer */}
          <div className="absolute bottom-8 sm:bottom-12 left-6 sm:left-12 right-6 grid grid-cols-1 sm:grid-cols-3 gap-8 sm:gap-12 text-white z-10">
            <div>
              <div className="text-xs text-[#888888] uppercase tracking-widest mb-1 font-mono">ISSUES REPORTED</div>
              <div className="text-2xl sm:text-3xl font-bold tracking-tight">{totalIssues.toLocaleString()}</div>
              <div className="text-[11px] text-[#888888] mt-1 font-normal">Citizen reports submitted</div>
            </div>
            <div>
              <div className="text-xs text-[#888888] uppercase tracking-widest mb-1 font-mono">COMMUNITY VERIFICATIONS</div>
              <div className="text-2xl sm:text-3xl font-bold tracking-tight">{totalVerifications.toLocaleString()}</div>
              <div className="text-[11px] text-[#888888] mt-1 font-normal">Community validation actions</div>
            </div>
            <div>
              <div className="text-xs text-[#888888] uppercase tracking-widest mb-1 font-mono">ACTIVE CIVIC CASES</div>
              <div className="text-2xl sm:text-3xl font-bold tracking-tight">{activeCases.toLocaleString()}</div>
              <div className="text-[11px] text-[#888888] mt-1 font-normal">Currently tracked issues</div>
            </div>
          </div>
        </div>
      </section>

      {/* Bento Grid Feature Section */}
      <section className="max-w-[1200px] mx-auto px-6 mb-32 w-full">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Large Feature */}
          <div className="md:col-span-2 glass-card p-8 sm:p-12 flex flex-col justify-between min-h-[380px]">
            <div>
              <div className="text-xs text-white uppercase tracking-widest mb-6 font-bold font-mono">Autonomous Infrastructure</div>
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4 uppercase tracking-tight">Neural Grid Management</h3>
              <p className="text-sm sm:text-base text-[#888888] max-w-md leading-relaxed">
                Snap a photo and describe the municipal issue. Our Gemini AI multimodal processing auto-categorizes and assesses severity instantly.
              </p>
            </div>
            <div className="flex flex-wrap gap-3 mt-8">
              <span className="bg-[#2a2a2a] text-white px-3 py-1.5 text-[10px] tracking-widest uppercase font-bold font-mono">INSTANT REPORTING</span>
              <span className="bg-[#2a2a2a] text-white px-3 py-1.5 text-[10px] tracking-widest uppercase font-bold font-mono">GEMINI VISION</span>
            </div>
          </div>

          {/* Small Feature 1 */}
          <div className="glass-card p-8 sm:p-12 flex flex-col justify-end min-h-[380px]">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-white mb-3 uppercase tracking-tight">Hyperlocal Pinned</h3>
              <p className="text-sm sm:text-base text-[#888888] leading-relaxed">
                Issues are pinned to precise locations via OpenStreetMap, allowing neighbors to verify and prioritize local problems.
              </p>
            </div>
          </div>

          {/* Small Feature 2 */}
          <div className="glass-card p-8 sm:p-12 flex flex-col justify-end min-h-[380px]">
            <div>
              <h3 className="text-xl sm:text-2xl font-bold text-white mb-3 uppercase tracking-tight">Community Verification</h3>
              <p className="text-sm sm:text-base text-[#888888] leading-relaxed">
                Earn civic points, unlock badges, and track your neighborhood municipal resolution score over time.
              </p>
            </div>
          </div>

          {/* Medium Feature */}
          <div className="md:col-span-2 glass-card p-8 sm:p-12 flex flex-col md:flex-row items-center gap-8 md:gap-12 overflow-hidden min-h-[380px]">
            <div className="w-full md:w-1/2">
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4 uppercase tracking-tight">Seamless Lifecycle</h3>
              <p className="text-sm sm:text-base text-[#888888] leading-relaxed">
                From reported pothole to patched municipal road in transparent stages tracked on live interactive discovery maps.
              </p>
            </div>
            <div className="w-full md:w-1/2 relative h-28 flex flex-col justify-center gap-3">
              <div className="h-1 w-full bg-white/20"></div>
              <div className="h-1 w-2/3 bg-white"></div>
              <div className="h-1 w-full bg-white/40"></div>
              <div className="h-1 w-1/2 bg-white/10"></div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA / Information List */}
      <section className="max-w-[1200px] mx-auto px-6 mb-24 w-full">
        <div className="border-t border-[#222222]">
          <div className="py-20 sm:py-24 grid grid-cols-1 md:grid-cols-2 gap-12 sm:gap-24">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-white uppercase tracking-tight leading-snug">
              Building Smarter Cities Through Community Action.
            </h2>
            <ul className="space-y-12">
              <li className="flex items-start gap-6 sm:gap-8 group">
                <span className="text-xs text-[#888888] pt-1.5 font-mono">01</span>
                <div>
                  <h4 className="text-lg sm:text-xl font-bold text-white mb-2 uppercase group-hover:text-[#cccccc] transition-colors tracking-tight">Community Participation</h4>
                  <p className="text-sm text-[#888888] leading-relaxed">Citizens actively contribute by reporting, verifying, and monitoring civic issues.</p>
                </div>
              </li>
              <li className="flex items-start gap-6 sm:gap-8 group border-t border-[#222222] pt-12">
                <span className="text-xs text-[#888888] pt-1.5 font-mono">02</span>
                <div>
                  <h4 className="text-lg sm:text-xl font-bold text-white mb-2 uppercase group-hover:text-[#cccccc] transition-colors tracking-tight">Data-Driven Decision Making</h4>
                  <p className="text-sm text-[#888888] leading-relaxed">AI-powered analysis helps identify priority infrastructure concerns and emerging trends.</p>
                </div>
              </li>
              <li className="flex items-start gap-6 sm:gap-8 group border-t border-[#222222] pt-12">
                <span className="text-xs text-[#888888] pt-1.5 font-mono">03</span>
                <div>
                  <h4 className="text-lg sm:text-xl font-bold text-white mb-2 uppercase group-hover:text-[#cccccc] transition-colors tracking-tight">Transparency</h4>
                  <p className="text-sm text-[#888888] leading-relaxed">Track issues through every stage of resolution.</p>
                </div>
              </li>
              <li className="flex items-start gap-6 sm:gap-8 group border-t border-[#222222] pt-12">
                <span className="text-xs text-[#888888] pt-1.5 font-mono">04</span>
                <div>
                  <h4 className="text-lg sm:text-xl font-bold text-white mb-2 uppercase group-hover:text-[#cccccc] transition-colors tracking-tight">Collaborative Governance</h4>
                  <p className="text-sm text-[#888888] leading-relaxed">Connect citizens, communities, and authorities through shared civic intelligence.</p>
                </div>
              </li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

