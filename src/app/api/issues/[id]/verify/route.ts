import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { revalidatePath } from 'next/cache';

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const resolvedParams = await params;
    const { id } = resolvedParams;
    const body = await request.json();
    const { type } = body; // 'verify' or 'flag'

    if (type !== 'verify' && type !== 'flag') {
      return NextResponse.json({ error: 'Invalid verification type' }, { status: 400 });
    }

    // Insert verification record
    console.log(`[Verify API] Inserting ${type} for issue ${id}`);
    const { error: insertError } = await supabase
      .from('verifications')
      .insert({
        issue_id: id,
        verification_type: type
      });

    if (insertError) {
      console.error("[Verify API] Insert error:", insertError);
      throw insertError;
    }

    // Check count to automatically update status if it hits 3 'verify' votes
    if (type === 'verify') {
      const { count, error: countError } = await supabase
        .from('verifications')
        .select('*', { count: 'exact', head: true })
        .eq('issue_id', id)
        .eq('verification_type', 'verify');

      console.log(`[Verify API] Current verification count for ${id}: ${count}`);

      if (!countError && count !== null && count >= 3) {
        console.log(`[Verify API] Threshold reached (>= 3). Attempting to upgrade status...`);
        // Only update if current status is 'Reported' to avoid downgrading
        const { data: issue } = await supabase
          .from('issues')
          .select('status')
          .eq('id', id)
          .single();

        console.log(`[Verify API] Current status in DB: ${issue?.status}`);

        if (issue && issue.status === 'Reported') {
          console.log(`[Verify API] Upgrading status to Verified`);
          const { error: updateError } = await supabase
            .from('issues')
            .update({ status: 'Verified' })
            .eq('id', id);
            
          if (updateError) {
             console.error("[Verify API] Failed to update issue status:", updateError);
          }
        }
      } else if (countError) {
        console.error("[Verify API] Count error:", countError);
      }
    }

    // Force Next.js to revalidate caches so dashboard and issue details update instantly
    console.log(`[Verify API] Revalidating cache paths...`);
    revalidatePath(`/issue/${id}`);
    revalidatePath(`/dashboard`);
    revalidatePath(`/impact`);

    return NextResponse.json({ success: true });
  } catch (error: any) {
    console.error("Verification error:", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
