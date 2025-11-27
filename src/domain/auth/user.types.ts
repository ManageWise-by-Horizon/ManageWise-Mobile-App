export type UserRole = "scrum_master" | "product_owner" | "developer";
export type Plan = "free" | "premium";

export interface Subscription {
  plan: Plan;
  tokensUsed: number;
  tokensLimit: number;
  userStoriesUsed: number;
  userStoriesLimit: number;
  startDate?: string;
  endDate?: string;
}

export interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  avatar: string;
  subscription: Subscription;
  resume?: {
    skills: string[];
    experience: string;
    certifications: string[];
  };
}
