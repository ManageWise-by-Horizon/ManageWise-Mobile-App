export type ChangeType = 
  // Cambios genéricos
  | 'created'
  | 'updated'
  | 'deleted'
  | 'assigned'
  | 'unassigned'
  | 'status_changed'
  | 'priority_changed'
  | 'progress_updated'
  | 'description_changed'
  | 'due_date_changed'
  | 'role_changed'
  
  // Específicos de Proyectos
  | 'project_created'
  | 'project_updated'
  | 'project_deleted'
  | 'project_status_changed'
  
  // Específicos de Historias de Usuario
  | 'user_story_created'
  | 'user_story_updated'
  | 'user_story_deleted'
  | 'user_story_status_changed'
  | 'user_story_priority_changed'
  
  // Específicos de Tareas
  | 'task_created'
  | 'task_updated'
  | 'task_deleted'
  | 'task_status_changed'
  | 'task_assigned'
  | 'task_unassigned'
  
  // Específicos de Sprints
  | 'sprint_created'
  | 'sprint_updated'
  | 'sprint_deleted'
  | 'sprint_started'
  | 'sprint_completed'
  
  // Específicos de OKRs
  | 'objective_created'
  | 'objective_updated'
  | 'objective_deleted'
  | 'key_result_created'
  | 'key_result_updated'
  | 'key_result_deleted'
  | 'key_result_progress_updated'
  
  // Específicos de Comentarios
  | 'comment_created'
  | 'comment_updated'
  | 'comment_deleted'
  
  // Específicos de Miembros
  | 'member_added'
  | 'member_removed'
  | 'member_role_changed';

export type EntityType = 
  | 'project'
  | 'userStory'
  | 'task'
  | 'sprint'
  | 'objective'
  | 'keyResult'
  | 'comment'
  | 'member';
