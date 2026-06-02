import { Component, Input, Output, EventEmitter, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Person, Task, TaskPriority, TaskStatus } from '../../models/task.model';
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-task-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="modal-overlay" (click)="onOverlayClick($event)" id="task-modal-overlay">
      <div class="modal-container animate-scale-in" (click)="$event.stopPropagation()">

        <!-- Modal Header -->
        <div class="modal-header" [style.background]="'linear-gradient(135deg, ' + person.gradientFrom + ', ' + person.gradientTo + ')'">
          <div class="modal-header-content">
            <div class="person-avatar-lg">{{ person.avatar }}</div>
            <div class="person-info">
              <h2 class="person-name-modal">{{ person.name }}</h2>
              <span class="person-role-modal">{{ person.role }}</span>
            </div>
          </div>
          <button class="modal-close-btn" (click)="close.emit()" id="modal-close-btn" aria-label="Cerrar modal">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
          <!-- Stats bar -->
          <div class="stats-bar">
            <div class="stat-item">
              <span class="stat-number">{{ stats.total }}</span>
              <span class="stat-label">Total</span>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-item">
              <span class="stat-number" style="color: #34d399">{{ stats.completed }}</span>
              <span class="stat-label">Completadas</span>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-item">
              <span class="stat-number" style="color: #fbbf24">{{ stats.inProgress }}</span>
              <span class="stat-label">En progreso</span>
            </div>
            <div class="stat-divider"></div>
            <div class="stat-item">
              <span class="stat-number" style="color: #94a3b8">{{ stats.pending }}</span>
              <span class="stat-label">Pendientes</span>
            </div>
          </div>
        </div>

        <!-- Modal Body -->
        <div class="modal-body">

          <!-- Progress section -->
          <div class="progress-section">
            <div class="progress-label">
              <span>Progreso general</span>
              <strong>{{ stats.progress }}%</strong>
            </div>
            <div class="progress-track">
              <div class="progress-fill" [style.width.%]="stats.progress"
                   [style.background]="'linear-gradient(90deg, ' + person.gradientFrom + ', ' + person.gradientTo + ')'">
              </div>
            </div>
          </div>

          <!-- Tabs -->
          <div class="tabs-container">
            <button class="tab-btn" [class.active]="activeTab === 'tasks'" (click)="activeTab = 'tasks'" id="tab-tasks">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M9 11l3 3L22 4"></path>
                <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"></path>
              </svg>
              Tareas ({{ person.tasks.length }})
            </button>
            <button class="tab-btn" [class.active]="activeTab === 'add'" (click)="activeTab = 'add'; resetForm()" id="tab-add-task">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <circle cx="12" cy="12" r="10"></circle>
                <line x1="12" y1="8" x2="12" y2="16"></line>
                <line x1="8" y1="12" x2="16" y2="12"></line>
              </svg>
              Nueva Tarea
            </button>
          </div>

          <!-- Tasks List Tab -->
          <div *ngIf="activeTab === 'tasks'" class="tasks-list">
            <div *ngIf="person.tasks.length === 0" class="empty-state">
              <div class="empty-icon">📋</div>
              <p>No hay tareas asignadas</p>
              <button class="btn-add-first" (click)="activeTab = 'add'">Añadir primera tarea</button>
            </div>

            <div *ngFor="let task of person.tasks; trackBy: trackById" class="task-card" [class]="'priority-' + task.priority">
              <div class="task-card-left">
                <div class="task-priority-dot" [style.background]="getPriorityColor(task.priority)"></div>
              </div>
              <div class="task-card-body">
                <div class="task-card-header">
                  <h4 class="task-title" [class.completed]="task.status === 'completada'">{{ task.title }}</h4>
                  <div class="task-badges">
                    <span class="badge priority-badge" [class]="'priority-' + task.priority">
                      {{ getPriorityLabel(task.priority) }}
                    </span>
                    <span class="badge status-badge" [class]="'status-' + task.status">
                      {{ getStatusLabel(task.status) }}
                    </span>
                  </div>
                </div>
                <p class="task-description">{{ task.description }}</p>
                <div class="task-meta">
                  <span class="task-due">
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect>
                      <line x1="16" y1="2" x2="16" y2="6"></line>
                      <line x1="8" y1="2" x2="8" y2="6"></line>
                      <line x1="3" y1="10" x2="21" y2="10"></line>
                    </svg>
                    {{ formatDate(task.dueDate) }}
                  </span>
                  <div class="task-actions">
                    <select class="status-select" [value]="task.status"
                            (change)="onStatusChange(task.id, $event)"
                            [id]="'status-' + task.id">
                      <option value="pendiente">Pendiente</option>
                      <option value="en-progreso">En progreso</option>
                      <option value="completada">Completada</option>
                    </select>
                    <button class="btn-delete" (click)="deleteTask(task.id)" [id]="'delete-' + task.id" aria-label="Eliminar tarea">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <polyline points="3 6 5 6 21 6"></polyline>
                        <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"></path>
                        <path d="M10 11v6"></path>
                        <path d="M14 11v6"></path>
                      </svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Add Task Tab -->
          <div *ngIf="activeTab === 'add'" class="add-task-form">
            <div class="form-group">
              <label for="task-title">Título de la tarea *</label>
              <input
                type="text"
                id="task-title"
                [(ngModel)]="newTask.title"
                placeholder="Ej: Implementar nueva funcionalidad..."
                class="form-input"
                maxlength="80">
              <span class="char-count">{{ newTask.title.length }}/80</span>
            </div>

            <div class="form-group">
              <label for="task-description">Descripción</label>
              <textarea
                id="task-description"
                [(ngModel)]="newTask.description"
                placeholder="Describe la tarea en detalle..."
                class="form-textarea"
                rows="3"
                maxlength="300">
              </textarea>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="task-priority">Prioridad</label>
                <select id="task-priority" [(ngModel)]="newTask.priority" class="form-select">
                  <option value="alta">🔴 Alta</option>
                  <option value="media">🟡 Media</option>
                  <option value="baja">🟢 Baja</option>
                </select>
              </div>
              <div class="form-group">
                <label for="task-status">Estado inicial</label>
                <select id="task-status" [(ngModel)]="newTask.status" class="form-select">
                  <option value="pendiente">Pendiente</option>
                  <option value="en-progreso">En progreso</option>
                  <option value="completada">Completada</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label for="task-due-date">Fecha límite</label>
              <input
                type="date"
                id="task-due-date"
                [(ngModel)]="newTask.dueDate"
                class="form-input"
                [min]="today">
            </div>

            <div class="form-actions">
              <button class="btn-cancel" (click)="activeTab = 'tasks'" id="btn-cancel-task">
                Cancelar
              </button>
              <button
                class="btn-submit"
                (click)="submitTask()"
                [disabled]="!newTask.title.trim()"
                [style.background]="'linear-gradient(135deg, ' + person.gradientFrom + ', ' + person.gradientTo + ')'"
                id="btn-submit-task">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                  <line x1="12" y1="5" x2="12" y2="19"></line>
                  <line x1="5" y1="12" x2="19" y2="12"></line>
                </svg>
                Añadir Tarea
              </button>
            </div>
          </div>

        </div>
      </div>
    </div>
  `,
  styles: [`
    .modal-overlay {
      position: fixed;
      inset: 0;
      background: rgba(0, 0, 0, 0.7);
      backdrop-filter: blur(8px);
      -webkit-backdrop-filter: blur(8px);
      z-index: 1000;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 16px;
      animation: fadeIn 0.2s ease;
    }

    .modal-container {
      background: #141929;
      border: 1px solid rgba(255, 255, 255, 0.08);
      border-radius: 20px;
      width: 100%;
      max-width: 620px;
      max-height: 90vh;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      box-shadow: 0 25px 60px rgba(0, 0, 0, 0.6), 0 0 0 1px rgba(255,255,255,0.05);
    }

    /* Header */
    .modal-header {
      padding: 24px 24px 0;
      position: relative;
      border-radius: 20px 20px 0 0;
    }

    .modal-header-content {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 20px;
    }

    .person-avatar-lg {
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: rgba(255,255,255,0.15);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 2rem;
      border: 3px solid rgba(255,255,255,0.3);
      box-shadow: 0 4px 16px rgba(0,0,0,0.3);
      flex-shrink: 0;
    }

    .person-name-modal {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 1.4rem;
      font-weight: 700;
      color: white;
      margin-bottom: 4px;
    }

    .person-role-modal {
      color: rgba(255,255,255,0.7);
      font-size: 0.875rem;
      font-weight: 500;
    }

    .modal-close-btn {
      position: absolute;
      top: 16px;
      right: 16px;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: rgba(255,255,255,0.15);
      border: none;
      color: white;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s, transform 0.2s;
    }

    .modal-close-btn:hover {
      background: rgba(255,255,255,0.25);
      transform: rotate(90deg);
    }

    .stats-bar {
      display: flex;
      align-items: center;
      background: rgba(0,0,0,0.2);
      border-radius: 12px 12px 0 0;
      padding: 12px 20px;
      gap: 0;
    }

    .stat-item {
      flex: 1;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
    }

    .stat-number {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 1.3rem;
      font-weight: 700;
      color: white;
    }

    .stat-label {
      font-size: 0.7rem;
      color: rgba(255,255,255,0.6);
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .stat-divider {
      width: 1px;
      height: 32px;
      background: rgba(255,255,255,0.2);
      margin: 0 8px;
    }

    /* Body */
    .modal-body {
      overflow-y: auto;
      padding: 20px 24px 24px;
      flex: 1;
    }

    .modal-body::-webkit-scrollbar { width: 4px; }
    .modal-body::-webkit-scrollbar-track { background: transparent; }
    .modal-body::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 4px; }

    /* Progress */
    .progress-section {
      margin-bottom: 20px;
    }

    .progress-label {
      display: flex;
      justify-content: space-between;
      font-size: 0.8rem;
      color: #94a3b8;
      margin-bottom: 8px;
    }

    .progress-label strong {
      color: #f0f4ff;
    }

    .progress-track {
      height: 6px;
      background: rgba(255,255,255,0.06);
      border-radius: 99px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      border-radius: 99px;
      transition: width 0.6s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    /* Tabs */
    .tabs-container {
      display: flex;
      background: rgba(255,255,255,0.04);
      border-radius: 10px;
      padding: 4px;
      margin-bottom: 20px;
      gap: 4px;
    }

    .tab-btn {
      flex: 1;
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      padding: 10px;
      border: none;
      border-radius: 8px;
      background: transparent;
      color: #94a3b8;
      font-size: 0.85rem;
      font-weight: 500;
      cursor: pointer;
      transition: all 0.2s;
      font-family: 'Inter', sans-serif;
    }

    .tab-btn:hover {
      color: #f0f4ff;
      background: rgba(255,255,255,0.05);
    }

    .tab-btn.active {
      background: rgba(108, 99, 255, 0.2);
      color: #a78bfa;
      border: 1px solid rgba(108, 99, 255, 0.3);
    }

    /* Tasks List */
    .tasks-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .empty-state {
      text-align: center;
      padding: 40px 20px;
      color: #94a3b8;
    }

    .empty-icon {
      font-size: 3rem;
      margin-bottom: 12px;
    }

    .empty-state p {
      margin-bottom: 16px;
    }

    .btn-add-first {
      padding: 10px 20px;
      background: rgba(108, 99, 255, 0.2);
      border: 1px solid rgba(108, 99, 255, 0.4);
      color: #a78bfa;
      border-radius: 8px;
      cursor: pointer;
      font-family: 'Inter', sans-serif;
      font-size: 0.875rem;
      transition: all 0.2s;
    }

    .btn-add-first:hover {
      background: rgba(108, 99, 255, 0.3);
    }

    .task-card {
      display: flex;
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(255,255,255,0.06);
      border-radius: 12px;
      overflow: hidden;
      transition: all 0.2s;
    }

    .task-card:hover {
      background: rgba(255,255,255,0.05);
      border-color: rgba(255,255,255,0.1);
      transform: translateY(-1px);
    }

    .task-card-left {
      width: 4px;
      flex-shrink: 0;
    }

    .task-card.priority-alta .task-card-left { background: #ef4444; }
    .task-card.priority-media .task-card-left { background: #fbbf24; }
    .task-card.priority-baja .task-card-left { background: #34d399; }

    .task-priority-dot {
      width: 4px;
      height: 100%;
    }

    .task-card-body {
      flex: 1;
      padding: 12px 14px;
    }

    .task-card-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      gap: 8px;
      margin-bottom: 6px;
      flex-wrap: wrap;
    }

    .task-title {
      font-size: 0.9rem;
      font-weight: 600;
      color: #f0f4ff;
      line-height: 1.3;
    }

    .task-title.completed {
      text-decoration: line-through;
      color: #4a5568;
    }

    .task-badges {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
      flex-shrink: 0;
    }

    .badge {
      padding: 2px 8px;
      border-radius: 99px;
      font-size: 0.7rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.04em;
    }

    .priority-badge.priority-alta { background: rgba(239, 68, 68, 0.15); color: #f87171; border: 1px solid rgba(239, 68, 68, 0.3); }
    .priority-badge.priority-media { background: rgba(251, 191, 36, 0.15); color: #fbbf24; border: 1px solid rgba(251, 191, 36, 0.3); }
    .priority-badge.priority-baja { background: rgba(52, 211, 153, 0.15); color: #34d399; border: 1px solid rgba(52, 211, 153, 0.3); }

    .status-badge.status-pendiente { background: rgba(148, 163, 184, 0.1); color: #94a3b8; border: 1px solid rgba(148, 163, 184, 0.2); }
    .status-badge.status-en-progreso { background: rgba(251, 191, 36, 0.1); color: #fbbf24; border: 1px solid rgba(251, 191, 36, 0.2); }
    .status-badge.status-completada { background: rgba(52, 211, 153, 0.1); color: #34d399; border: 1px solid rgba(52, 211, 153, 0.2); }

    .task-description {
      font-size: 0.8rem;
      color: #94a3b8;
      line-height: 1.5;
      margin-bottom: 10px;
    }

    .task-meta {
      display: flex;
      align-items: center;
      justify-content: space-between;
      flex-wrap: wrap;
      gap: 8px;
    }

    .task-due {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 0.75rem;
      color: #64748b;
    }

    .task-actions {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .status-select {
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.1);
      color: #94a3b8;
      border-radius: 6px;
      padding: 4px 8px;
      font-size: 0.75rem;
      cursor: pointer;
      font-family: 'Inter', sans-serif;
      outline: none;
      transition: border-color 0.2s;
    }

    .status-select:hover {
      border-color: rgba(108, 99, 255, 0.4);
    }

    .status-select option {
      background: #1a2035;
    }

    .btn-delete {
      width: 28px;
      height: 28px;
      border-radius: 6px;
      background: rgba(239, 68, 68, 0.1);
      border: 1px solid rgba(239, 68, 68, 0.2);
      color: #f87171;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: all 0.2s;
    }

    .btn-delete:hover {
      background: rgba(239, 68, 68, 0.2);
      transform: scale(1.05);
    }

    /* Add Task Form */
    .add-task-form {
      display: flex;
      flex-direction: column;
      gap: 16px;
    }

    .form-group {
      display: flex;
      flex-direction: column;
      gap: 6px;
      position: relative;
    }

    .form-group label {
      font-size: 0.8rem;
      font-weight: 600;
      color: #94a3b8;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .form-input, .form-textarea, .form-select {
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.08);
      border-radius: 10px;
      padding: 11px 14px;
      color: #f0f4ff;
      font-size: 0.875rem;
      font-family: 'Inter', sans-serif;
      outline: none;
      transition: border-color 0.2s, box-shadow 0.2s;
      width: 100%;
    }

    .form-input:focus, .form-textarea:focus, .form-select:focus {
      border-color: rgba(108, 99, 255, 0.5);
      box-shadow: 0 0 0 3px rgba(108, 99, 255, 0.1);
    }

    .form-input::placeholder, .form-textarea::placeholder {
      color: #4a5568;
    }

    .form-textarea {
      resize: vertical;
      min-height: 80px;
    }

    .form-select {
      cursor: pointer;
    }

    .form-select option {
      background: #1a2035;
    }

    .char-count {
      position: absolute;
      right: 10px;
      bottom: 10px;
      font-size: 0.7rem;
      color: #4a5568;
    }

    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }

    .form-actions {
      display: flex;
      gap: 10px;
      justify-content: flex-end;
      padding-top: 8px;
      border-top: 1px solid rgba(255,255,255,0.06);
    }

    .btn-cancel {
      padding: 11px 20px;
      border-radius: 10px;
      background: transparent;
      border: 1px solid rgba(255,255,255,0.1);
      color: #94a3b8;
      font-size: 0.875rem;
      cursor: pointer;
      font-family: 'Inter', sans-serif;
      transition: all 0.2s;
    }

    .btn-cancel:hover {
      background: rgba(255,255,255,0.05);
      color: #f0f4ff;
    }

    .btn-submit {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 11px 24px;
      border-radius: 10px;
      border: none;
      color: white;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      font-family: 'Inter', sans-serif;
      transition: all 0.2s;
      box-shadow: 0 4px 14px rgba(108, 99, 255, 0.3);
    }

    .btn-submit:hover:not(:disabled) {
      transform: translateY(-1px);
      box-shadow: 0 6px 20px rgba(108, 99, 255, 0.4);
    }

    .btn-submit:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }

    @keyframes scaleIn {
      from { opacity: 0; transform: scale(0.9); }
      to { opacity: 1; transform: scale(1); }
    }

    @media (max-width: 480px) {
      .modal-container { border-radius: 16px; }
      .form-row { grid-template-columns: 1fr; }
      .task-card-header { flex-direction: column; }
      .stats-bar { gap: 0; }
      .stat-label { font-size: 0.6rem; }
    }
  `]
})
export class TaskModalComponent implements OnInit {
  @Input() person!: Person;
  @Output() close = new EventEmitter<void>();

  private taskService = inject(TaskService);

  activeTab: 'tasks' | 'add' = 'tasks';
  today = new Date().toISOString().split('T')[0];

  newTask = {
    title: '',
    description: '',
    priority: 'media' as TaskPriority,
    status: 'pendiente' as TaskStatus,
    dueDate: ''
  };

  get stats() {
    return this.taskService.getTaskStats(this.person);
  }

  ngOnInit(): void {}

  onOverlayClick(event: MouseEvent): void {
    if ((event.target as HTMLElement).classList.contains('modal-overlay')) {
      this.close.emit();
    }
  }

  resetForm(): void {
    this.newTask = {
      title: '',
      description: '',
      priority: 'media',
      status: 'pendiente',
      dueDate: ''
    };
  }

  submitTask(): void {
    if (!this.newTask.title.trim()) return;
    this.taskService.addTask(this.person.id, {
      title: this.newTask.title.trim(),
      description: this.newTask.description.trim(),
      priority: this.newTask.priority,
      status: this.newTask.status,
      dueDate: this.newTask.dueDate || this.today
    });
    this.activeTab = 'tasks';
    this.resetForm();
  }

  onStatusChange(taskId: string, event: Event): void {
    const status = (event.target as HTMLSelectElement).value as TaskStatus;
    this.taskService.updateTaskStatus(this.person.id, taskId, status);
  }

  deleteTask(taskId: string): void {
    this.taskService.deleteTask(this.person.id, taskId);
  }

  getPriorityColor(priority: TaskPriority): string {
    const colors = { alta: '#ef4444', media: '#fbbf24', baja: '#34d399' };
    return colors[priority];
  }

  getPriorityLabel(priority: TaskPriority): string {
    const labels = { alta: 'Alta', media: 'Media', baja: 'Baja' };
    return labels[priority];
  }

  getStatusLabel(status: TaskStatus): string {
    const labels = { 'pendiente': 'Pendiente', 'en-progreso': 'En progreso', 'completada': '✓ Hecha' };
    return labels[status];
  }

  formatDate(dateStr: string): string {
    if (!dateStr) return 'Sin fecha';
    const date = new Date(dateStr + 'T00:00:00');
    return date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', year: 'numeric' });
  }

  trackById(index: number, task: Task): string {
    return task.id;
  }
}
