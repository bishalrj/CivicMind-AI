"use client";

import React, { useState, useMemo } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { MapPin, Clock, ArrowRight, ThumbsUp } from 'lucide-react';
import Link from 'next/link';

function getSeverityColor(severity: string) {
  switch (severity) {
    case 'Critical': return 'bg-destructive/20 text-destructive border-destructive/50';
    case 'High': return 'bg-orange-500/20 text-orange-500 border-orange-500/50';
    case 'Medium': return 'bg-yellow-500/20 text-yellow-500 border-yellow-500/50';
    default: return 'bg-muted text-muted-foreground border-border';
  }
}

function IssueThumbnail({ src }: { src?: string }) {
  const [loaded, setLoaded] = useState(false);

  if (!src) {
    return (
      <div className="w-full md:w-48 h-48 md:h-auto bg-[#111111] shrink-0 flex items-center justify-center text-xs text-muted-foreground border-b md:border-b-0 md:border-r border-border">
        No Image
      </div>
    );
  }

  return (
    <div className="w-full md:w-48 h-48 md:h-auto bg-[#111111] shrink-0 relative overflow-hidden border-b md:border-b-0 md:border-r border-border">
      {!loaded && (
        <div className="absolute inset-0 bg-[#1a1a1a] animate-pulse flex items-center justify-center">
          <div className="h-5 w-5 rounded-full border-2 border-primary border-t-transparent animate-spin opacity-50" />
        </div>
      )}
      <img
        src={src}
        alt="Issue Thumbnail"
        loading="lazy"
        onLoad={() => setLoaded(true)}
        className={`w-full h-full object-cover transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`}
      />
    </div>
  );
}

export default function DashboardTabs({ issues }: { issues: any[] }) {
  const [activeTab, setActiveTab] = useState('all');
  const [mounted, setMounted] = useState(false);

  React.useEffect(() => {
    setMounted(true);
  }, []);

  const timeAgo = (dateString: string) => {
    try {
      if (!mounted) {
        return dateString ? dateString.slice(0, 10) : '';
      }
      const date = new Date(dateString);
      return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    } catch {
      return '';
    }
  };

  const activeIssues = useMemo(() => issues.filter(i => i.status !== 'Resolved'), [issues]);
  const resolvedIssuesList = useMemo(() => issues.filter(i => i.status === 'Resolved'), [issues]);

  const currentList = useMemo(() => {
    if (activeTab === 'active') return activeIssues;
    if (activeTab === 'resolved') return resolvedIssuesList;
    return issues;
  }, [activeTab, issues, activeIssues, resolvedIssuesList]);

  const IssueCard = ({ issue }: { issue: any }) => (
    <Card key={issue.id} className="overflow-hidden flex flex-col md:flex-row group transition-all hover:border-primary/40 bg-card border-border">
      <IssueThumbnail src={issue.image_url} />
      <div className="p-6 flex flex-col w-full">
        <div className="flex justify-between items-start mb-4 gap-2">
          <div>
            <Badge variant="outline" className={`mb-2 ${getSeverityColor(issue.severity)}`}>
              {issue.severity} Priority
            </Badge>
            <h3 className="font-semibold text-lg line-clamp-1 text-card-foreground">{issue.category} Issue</h3>
          </div>
          <Badge variant={issue.status === 'Resolved' ? 'default' : 'secondary'} className="whitespace-nowrap">
            {issue.status}
          </Badge>
        </div>
        
        <div className="mb-4">
          <p className="text-muted-foreground text-sm line-clamp-2 mt-1">
            {issue.description || `${issue.category} incident reported near ${issue.location || 'municipal center'}. Click details to view full inspection logs and media.`}
          </p>
        </div>
        
        <div className="mt-auto flex items-center justify-between text-xs text-muted-foreground">
          <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
            <span className="flex items-center gap-1">
              <ThumbsUp className="h-3 w-3" />
              {issue.verifyCount || 0} Verifications
            </span>
            <span className="flex items-center gap-1">
              <MapPin className="h-3 w-3" />
              <span className="truncate max-w-[120px]">{issue.location}</span>
              {issue.latitude && issue.longitude && (
                <span className="text-[10px] ml-1 bg-muted/50 px-1 rounded">({Number(issue.latitude).toFixed(4)}, {Number(issue.longitude).toFixed(4)})</span>
              )}
            </span>
            <span className="flex items-center gap-1" suppressHydrationWarning>
              <Clock className="h-3 w-3" />
              <span suppressHydrationWarning>{timeAgo(issue.created_at)}</span>
            </span>
          </div>
          <Button variant="ghost" size="sm" className="h-8 px-2 group-hover:bg-primary/10 group-hover:text-primary" render={<Link href={`/issue/${issue.id}`} />}>
            Details <ArrowRight className="ml-1 h-3 w-3" />
          </Button>
        </div>
      </div>
    </Card>
  );

  return (
    <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
      <div className="flex items-center justify-between mb-6">
        <TabsList>
          <TabsTrigger value="all">All Issues ({issues.length})</TabsTrigger>
          <TabsTrigger value="active">Active ({activeIssues.length})</TabsTrigger>
          <TabsTrigger value="resolved">Resolved ({resolvedIssuesList.length})</TabsTrigger>
        </TabsList>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {currentList.length === 0 ? (
          <div className="col-span-1 lg:col-span-2 text-center py-12 text-muted-foreground border rounded-xl border-dashed">
            No issues found in this category.
          </div>
        ) : (
          currentList.map((issue: any) => <IssueCard key={issue.id} issue={issue} />)
        )}
      </div>
    </Tabs>
  );
}
