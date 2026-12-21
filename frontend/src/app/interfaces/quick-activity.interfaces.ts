export interface QuickActivity {
  id: string;
  title: string;
  description: string;
  type: string;
  valueInHours: number;
  startTime: string;
  endTime: string;
  maxParticipants: number | null;
  comments: string;
  created: Date;
  updated: Date;
}
