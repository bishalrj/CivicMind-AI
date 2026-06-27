import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { revalidatePath } from 'next/cache';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const { status } = await request.json();

    if (!['In Progress', 'Resolved'].includes(status)) {
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 });
    }

    // Fetch the current issue first to check previous state and prevent duplicate points
    const { data: currentIssue, error: fetchError } = await supabase
      .from('issues')
      .select('status')
      .eq('id', resolvedParams.id)
      .single();

    if (fetchError || !currentIssue) {
      return NextResponse.json({ error: 'Issue not found' }, { status: 404 });
    }

    // If it's already exactly the status requested, do nothing
    if (currentIssue.status === status) {
      return NextResponse.json({ success: true, status, message: 'Already in this state' });
    }

    const updateData: any = { status };
    if (status === 'Resolved') {
      updateData.resolved_at = new Date().toISOString();
    }

    const { error } = await supabase
      .from('issues')
      .update(updateData)
      .eq('id', resolvedParams.id);

    if (error) {
      console.error("[Status API] Update error:", error);
      throw error;
    }

    console.log(`[Status API] Successfully updated issue ${resolvedParams.id} to ${status}`);

    // Gamification MVP: Award +20 points when transitioning to Resolved (Only once)
    // This acts as a reliable application-level point award if DB triggers aren't running
    if (status === 'Resolved' && currentIssue.status !== 'Resolved') {
      const { data: statsRow } = await supabase
        .from('community_stats')
        .select('total_points')
        .eq('id', 'global')
        .single();
        
      if (statsRow) {
        await supabase
          .from('community_stats')
          .update({ total_points: statsRow.total_points + 20 })
          .eq('id', 'global');
        console.log(`[Status API] Awarded +20 points for resolving issue ${resolvedParams.id}`);
      }
    }

    // Revalidate caches to instantly update the UI
    revalidatePath(`/issue/${resolvedParams.id}`);
    revalidatePath(`/dashboard`);
    revalidatePath(`/leaderboard`);

    return NextResponse.json({ success: true, status });
  } catch (error: any) {
    console.error("Status update error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
