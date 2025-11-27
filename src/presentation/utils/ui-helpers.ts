import { COLORS } from '../styles/colors';

type ColorPair = { bg: string; text: string };

/**
 * Obtiene el par de colores (fondo y texto) para una prioridad dada.
 */
export const getPriorityColors = (priority: string): ColorPair => {
  const lowerPriority = priority.toLowerCase();
  return COLORS.priority[lowerPriority as keyof typeof COLORS.priority] || COLORS.default;
};

/**
 * Obtiene el par de colores para un estado de tarea/historia de usuario.
 */
export const getStatusColors = (status: string): ColorPair => {
  const lowerStatus = status.toLowerCase();
  switch (lowerStatus) {
    case 'todo':
    case 'not_started':
      return COLORS.status.todo;
    case 'in_progress':
      return COLORS.status.in_progress;
    case 'done':
    case 'completed':
      return COLORS.status.done;
    case 'at_risk':
      return COLORS.status.at_risk;
    default:
      return COLORS.default;
  }
};

/**
 * Obtiene la etiqueta legible para una prioridad.
 */
export const getPriorityLabel = (priority: string): string => {
  const labels: Record<string, string> = {
    urgent: "Urgente",
    high: "Alta",
    medium: "Media",
    low: "Baja",
  };
  return labels[priority.toLowerCase()] || priority;
};

/**
 * Obtiene la etiqueta legible para un estado.
 */
export const getStatusLabel = (status: string): string => {
  const labels: Record<string, string> = {
    todo: "Por hacer",
    in_progress: "En progreso",
    done: "Hecho",
    completed: "Completado",
    not_started: "No iniciado",
    at_risk: "En riesgo",
  };
  return labels[status.toLowerCase()] || status;
};
