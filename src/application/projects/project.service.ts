import { projectRepository } from '../../infrastructure/repositories/project.repository';

export const projectService = {
  async deleteProject(projectId: string, currentUserId?: string) {
    return await projectRepository.cascadeDeleteProject({
      projectId,
      currentUserId,
      onProgress: (entity, count) => {
        console.log(`Deleted ${count} ${entity}`);
      },
      onError: (entity, error) => {
        console.error(`Error deleting ${entity}:`, error);
      },
    });
  },
};
