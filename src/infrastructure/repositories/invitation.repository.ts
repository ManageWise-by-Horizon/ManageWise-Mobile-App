import { Invitation } from '../../domain/projects/invitation.types';
import { createApiUrl, apiRequestJson } from '../services/api-config';

export const invitationRepository = {
  async getInvitations(): Promise<Invitation[]> {
    return await apiRequestJson<Invitation[]>(createApiUrl('/invitations'));
  },

  async getInvitationById(invitationId: string): Promise<Invitation | null> {
    try {
      return await apiRequestJson<Invitation>(createApiUrl(`/invitations/${invitationId}`));
    } catch (error) {
      return null;
    }
  },
};
