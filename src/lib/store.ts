export type Issue = {
  id: string;
  category: string;
  severity: string;
  status: string;
  location: string;
  description: string;
  timeReported: string;
  image: string;
  ai_summary?: string;
  urgency_score?: number;
  recommended_action?: string;
  automated_insights?: string[];
};

const defaultIssues: Issue[] = [
  {
    id: 'ISS-001',
    category: 'Infrastructure',
    severity: 'High',
    status: 'In Progress',
    location: '4th Avenue & 12th St',
    description: 'Deep pothole causing traffic slowdowns and potential vehicle damage.',
    timeReported: '2 hours ago',
    image: 'https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80',
    ai_summary: 'A deep pothole is present in the road, posing a high risk of damage to passing vehicles.',
    urgency_score: 85,
    recommended_action: 'Dispatch road maintenance crew to fill pothole immediately.',
    automated_insights: ['Pothole dimensions estimated: ~2ft wide, 4+ inches deep', 'Located on primary arterial road', 'High risk of vehicle damage reported']
  },
  {
    id: 'ISS-002',
    category: 'Utilities',
    severity: 'Critical',
    status: 'Reported',
    location: 'Elm Street Residential Area',
    description: 'Significant water pipe burst. Flooding on the sidewalk.',
    timeReported: '5 hours ago',
    image: 'https://images.unsplash.com/photo-1542157585-ef20bfcce579?auto=format&fit=crop&w=800&q=80',
    ai_summary: 'Major water pipe burst causing active flooding in a residential area.',
    urgency_score: 95,
    recommended_action: 'Dispatch emergency utility crew to shut off water main.',
    automated_insights: ['Active water leak detected', 'Flooding on pedestrian path']
  },
  {
    id: 'ISS-003',
    category: 'Sanitation',
    severity: 'Medium',
    status: 'Resolved',
    location: 'Downtown Park Entrance',
    description: 'Overflowing garbage bins with debris scattered around.',
    timeReported: '2 days ago',
    image: 'https://images.unsplash.com/photo-1530587191325-3db32d826c18?auto=format&fit=crop&w=800&q=80',
    urgency_score: 40,
  },
  {
    id: 'ISS-004',
    category: 'Safety',
    severity: 'Medium',
    status: 'In Progress',
    location: 'Oakwood Neighborhood',
    description: 'Streetlight has been out for three consecutive nights.',
    timeReported: '1 day ago',
    image: 'https://images.unsplash.com/photo-1516081498668-3e4b3341b59a?auto=format&fit=crop&w=800&q=80',
    urgency_score: 60,
  }
];

declare global {
  var __issues: Issue[] | undefined;
}

if (!global.__issues) {
  global.__issues = defaultIssues;
}

export const getIssues = () => global.__issues || [];

export const getIssueById = (id: string) => {
  return getIssues().find(i => i.id === id);
};

export const addIssue = (issue: Issue) => {
  if (global.__issues) {
    global.__issues.unshift(issue);
  }
};
