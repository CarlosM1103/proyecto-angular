export type TaskPriority = 'alta' | 'media' | 'baja';
export type TaskStatus = 'pendiente' | 'en-progreso' | 'completada';

export interface Task {
  id: string;
  title: string;
  description: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string;
  createdAt: Date;
}

export interface Person {
  id: number;
  name: string;
  role: string;
  avatar: string;
  color: string;
  gradientFrom: string;
  gradientTo: string;
  tasks: Task[];
}
