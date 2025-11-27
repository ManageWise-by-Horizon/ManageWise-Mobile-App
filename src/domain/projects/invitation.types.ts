export interface Invitation {
  id: string;
  invitedBy: string;
  [key: string]: any;
}

export interface EnrichedInvitation extends Invitation {
  invitedByName: string;
}
