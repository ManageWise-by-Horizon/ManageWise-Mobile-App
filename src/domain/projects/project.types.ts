export interface Project {
  id: string;
  name: string;
  members: string[];
  // ... otras propiedades del proyecto
}

export interface CascadeDeleteResult {
  success: boolean;
  deletedEntities: {
    backlogs: number;
    userStories: number;
    tasks: number;
    sprints: number;
    meetings: number;
    okrs: number;
    invitations: number;
    notifications: number;
  };
  notifiedMembers: number;
  errors: Array<{
    entity: string;
    error: any;
  }>;
}
