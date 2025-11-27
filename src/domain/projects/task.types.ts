export interface Task {
  id: string;
  title: string;
  userStoryId: string;
  [key: string]: any;
}

export interface EnrichedTask extends Task {
  projectId: string;
  projectName?: string;
}
