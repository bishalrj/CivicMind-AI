"use client";

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ThumbsUp, Flag, Loader2, PlayCircle, CheckCircle2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

export function LifecycleButtons({ issueId, verifyCount, status }: { issueId: string, verifyCount: number, status: string }) {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleVerify = async (type: 'verify' | 'flag') => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/issues/${issueId}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type })
      });
      if (res.ok) {
        router.refresh();
      } else {
        alert("Action failed. Please try again.");
      }
    } catch (e) {
      console.error(e);
      alert("Network error.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus: 'In Progress' | 'Resolved') => {
    setIsLoading(true);
    try {
      const res = await fetch(`/api/issues/${issueId}/status`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus })
      });
      if (res.ok) {
        router.refresh();
      } else {
        alert("Action failed. Please try again.");
      }
    } catch (e) {
      console.error(e);
      alert("Network error.");
    } finally {
      setIsLoading(false);
    }
  };

  if (status === 'Reported') {
    return (
      <div className="flex items-center justify-between w-full">
        <div className="flex items-center gap-2">
          <div className="flex -space-x-2">
            {[1,2,3].map((i) => (
              <div key={i} className="w-8 h-8 rounded-full bg-muted border-2 border-background flex items-center justify-center text-xs font-bold">
                {String.fromCharCode(64 + Math.floor(Math.random() * 26) + 1)}
              </div>
            ))}
          </div>
          <span className="text-sm font-medium ml-2">
            {verifyCount > 0 ? `+${verifyCount} Neighbors verified` : "Be the first to verify"}
          </span>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm"
            className="border-destructive/50 text-destructive hover:bg-destructive hover:text-destructive-foreground"
            onClick={() => handleVerify('flag')}
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Flag className="h-4 w-4" />}
          </Button>
          <Button 
            variant="outline" 
            className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
            onClick={() => handleVerify('verify')}
            disabled={isLoading}
          >
            {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ThumbsUp className="mr-2 h-4 w-4" />} 
            Verify Issue
          </Button>
        </div>
      </div>
    );
  }

  if (status === 'Verified') {
    return (
      <div className="flex items-center justify-between w-full">
        <p className="text-sm font-medium">This issue has been verified by the community and is waiting to be addressed.</p>
        <Button 
          className="bg-blue-600 hover:bg-blue-700 text-white"
          onClick={() => handleStatusUpdate('In Progress')}
          disabled={isLoading}
        >
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <PlayCircle className="mr-2 h-4 w-4" />} 
          Start Work
        </Button>
      </div>
    );
  }

  if (status === 'In Progress') {
    return (
      <div className="flex items-center justify-between w-full">
        <p className="text-sm font-medium text-blue-600">Work is currently in progress for this issue.</p>
        <Button 
          className="bg-green-600 hover:bg-green-700 text-white"
          onClick={() => handleStatusUpdate('Resolved')}
          disabled={isLoading}
        >
          {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle2 className="mr-2 h-4 w-4" />} 
          Mark as Resolved
        </Button>
      </div>
    );
  }

  if (status === 'Resolved') {
    return (
      <div className="flex items-center justify-between w-full">
        <p className="text-sm font-medium text-green-600 flex items-center gap-2">
          <CheckCircle2 className="h-5 w-5" /> This issue has been successfully resolved.
        </p>
      </div>
    );
  }

  return null;
}
