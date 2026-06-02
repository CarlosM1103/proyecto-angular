import { Injectable, signal } from '@angular/core';
import { Person, Task, TaskPriority, TaskStatus } from '../models/task.model';

@Injectable({
  providedIn: 'root'
})
export class TaskService {

  private generateId(): string {
    return Math.random().toString(36).substr(2, 9) + Date.now().toString(36);
  }

  private readonly initialPeople: Person[] = [
    {
      id: 1,
      name: 'Ana García',
      role: 'Diseñadora UX/UI',
      avatar: '👩‍🎨',
      color: '#f472b6',
      gradientFrom: '#ec4899',
      gradientTo: '#a855f7',
      tasks: [
        {
          id: this.generateId(),
          title: 'Rediseñar página de inicio',
          description: 'Crear nuevos wireframes y prototipos para la landing page del producto.',
          priority: 'alta',
          status: 'en-progreso',
          dueDate: '2026-06-10',
          createdAt: new Date('2026-05-20')
        },
        {
          id: this.generateId(),
          title: 'Sistema de design tokens',
          description: 'Definir colores, tipografías y espaciados globales del sistema de diseño.',
          priority: 'media',
          status: 'pendiente',
          dueDate: '2026-06-15',
          createdAt: new Date('2026-05-22')
        },
        {
          id: this.generateId(),
          title: 'Pruebas de usabilidad',
          description: 'Coordinar y ejecutar sesiones de prueba con usuarios reales.',
          priority: 'baja',
          status: 'pendiente',
          dueDate: '2026-06-20',
          createdAt: new Date('2026-05-25')
        }
      ]
    },
    {
      id: 2,
      name: 'Carlos Mendoza',
      role: 'Desarrollador Backend',
      avatar: '👨‍💻',
      color: '#22d3ee',
      gradientFrom: '#06b6d4',
      gradientTo: '#3b82f6',
      tasks: [
        {
          id: this.generateId(),
          title: 'API REST de autenticación',
          description: 'Implementar endpoints de login, registro y refresh token con JWT.',
          priority: 'alta',
          status: 'en-progreso',
          dueDate: '2026-06-08',
          createdAt: new Date('2026-05-18')
        },
        {
          id: this.generateId(),
          title: 'Optimizar consultas SQL',
          description: 'Revisar y optimizar las consultas lentas detectadas en producción.',
          priority: 'alta',
          status: 'pendiente',
          dueDate: '2026-06-12',
          createdAt: new Date('2026-05-21')
        },
        {
          id: this.generateId(),
          title: 'Documentar Swagger',
          description: 'Añadir documentación OpenAPI a todos los endpoints del proyecto.',
          priority: 'media',
          status: 'completada',
          dueDate: '2026-05-30',
          createdAt: new Date('2026-05-10')
        }
      ]
    },
    {
      id: 3,
      name: 'Sofía Ramírez',
      role: 'Project Manager',
      avatar: '👩‍💼',
      color: '#34d399',
      gradientFrom: '#10b981',
      gradientTo: '#059669',
      tasks: [
        {
          id: this.generateId(),
          title: 'Sprint planning Q2',
          description: 'Organizar y facilitar la reunión de planificación del segundo trimestre.',
          priority: 'alta',
          status: 'completada',
          dueDate: '2026-05-28',
          createdAt: new Date('2026-05-15')
        },
        {
          id: this.generateId(),
          title: 'Informe de métricas',
          description: 'Compilar KPIs del equipo y preparar el dashboard mensual para dirección.',
          priority: 'media',
          status: 'en-progreso',
          dueDate: '2026-06-05',
          createdAt: new Date('2026-05-26')
        },
        {
          id: this.generateId(),
          title: 'Onboarding nuevos miembros',
          description: 'Preparar materiales y agenda de incorporación para los 2 nuevos desarrolladores.',
          priority: 'media',
          status: 'pendiente',
          dueDate: '2026-06-18',
          createdAt: new Date('2026-05-29')
        }
      ]
    },
    {
      id: 4,
      name: 'Marcus Johnson',
      role: 'Desarrollador Frontend',
      avatar: '👨‍🚀',
      color: '#fb923c',
      gradientFrom: '#f97316',
      gradientTo: '#ef4444',
      tasks: [
        {
          id: this.generateId(),
          title: 'Componentes UI reutilizables',
          description: 'Crear librería de botones, inputs, cards y modales con Angular.',
          priority: 'alta',
          status: 'en-progreso',
          dueDate: '2026-06-07',
          createdAt: new Date('2026-05-19')
        },
        {
          id: this.generateId(),
          title: 'Integración con API',
          description: 'Conectar el frontend con los endpoints de backend usando Angular HttpClient.',
          priority: 'alta',
          status: 'pendiente',
          dueDate: '2026-06-14',
          createdAt: new Date('2026-05-23')
        },
        {
          id: this.generateId(),
          title: 'Tests unitarios',
          description: 'Escribir specs de Jasmine/Karma para los componentes principales.',
          priority: 'baja',
          status: 'pendiente',
          dueDate: '2026-06-25',
          createdAt: new Date('2026-05-27')
        }
      ]
    },
    {
      id: 5,
      name: 'Luna Nakamura',
      role: 'Data Analyst',
      avatar: '👩‍🔬',
      color: '#a78bfa',
      gradientFrom: '#8b5cf6',
      gradientTo: '#6c63ff',
      tasks: [
        {
          id: this.generateId(),
          title: 'Dashboard de analytics',
          description: 'Diseñar e implementar panel de análisis con gráficas interactivas.',
          priority: 'alta',
          status: 'pendiente',
          dueDate: '2026-06-16',
          createdAt: new Date('2026-05-24')
        },
        {
          id: this.generateId(),
          title: 'Limpieza de datos',
          description: 'Normalizar y limpiar el dataset de clientes para el modelo predictivo.',
          priority: 'media',
          status: 'completada',
          dueDate: '2026-05-29',
          createdAt: new Date('2026-05-14')
        },
        {
          id: this.generateId(),
          title: 'Modelo de predicción',
          description: 'Entrenar modelo de ML para predecir churn de usuarios premium.',
          priority: 'alta',
          status: 'en-progreso',
          dueDate: '2026-06-22',
          createdAt: new Date('2026-05-28')
        }
      ]
    }
  ];

  people = signal<Person[]>(this.initialPeople);

  getPerson(id: number): Person | undefined {
    return this.people().find(p => p.id === id);
  }

  addTask(personId: number, taskData: Omit<Task, 'id' | 'createdAt'>): void {
    this.people.update(people =>
      people.map(person => {
        if (person.id === personId) {
          const newTask: Task = {
            ...taskData,
            id: this.generateId(),
            createdAt: new Date()
          };
          return { ...person, tasks: [...person.tasks, newTask] };
        }
        return person;
      })
    );
  }

  updateTaskStatus(personId: number, taskId: string, status: TaskStatus): void {
    this.people.update(people =>
      people.map(person => {
        if (person.id === personId) {
          return {
            ...person,
            tasks: person.tasks.map(task =>
              task.id === taskId ? { ...task, status } : task
            )
          };
        }
        return person;
      })
    );
  }

  deleteTask(personId: number, taskId: string): void {
    this.people.update(people =>
      people.map(person => {
        if (person.id === personId) {
          return { ...person, tasks: person.tasks.filter(t => t.id !== taskId) };
        }
        return person;
      })
    );
  }

  getTaskStats(person: Person) {
    const total = person.tasks.length;
    const completed = person.tasks.filter(t => t.status === 'completada').length;
    const inProgress = person.tasks.filter(t => t.status === 'en-progreso').length;
    const pending = person.tasks.filter(t => t.status === 'pendiente').length;
    const progress = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, inProgress, pending, progress };
  }
}
