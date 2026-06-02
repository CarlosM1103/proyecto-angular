import { Component, Input, Output, EventEmitter, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Person } from '../../models/task.model';
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-person-card',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="person-card" (click)="viewTasks.emit(person)" [id]="'person-card-' + person.id"
         [style.--card-color]="person.color"
         [style.--grad-from]="person.gradientFrom"
         [style.--grad-to]="person.gradientTo">

      <!-- Glow Background -->
      <div class="card-glow"></div>

      <!-- Card Content -->
      <div class="card-inner">

        <!-- Top Row: Avatar + Quick Stats -->
        <div class="card-top">
          <div class="avatar-wrapper">
            <div class="avatar" [style.background]="'linear-gradient(135deg, ' + person.gradientFrom + '33, ' + person.gradientTo + '22)'">
              <span class="avatar-emoji">{{ person.avatar }}</span>
            </div>
            <div class="status-indicator" [class]="getActivityClass()"></div>
          </div>

          <div class="quick-stats">
            <div class="quick-stat">
              <span class="qs-value">{{ stats.total }}</span>
              <span class="qs-label">tareas</span>
            </div>
            <div class="quick-stat-divider"></div>
            <div class="quick-stat">
              <span class="qs-value" style="color: #34d399">{{ stats.completed }}</span>
              <span class="qs-label">hechas</span>
            </div>
          </div>
        </div>

        <!-- Person Info -->
        <div class="card-info">
          <h3 class="person-name">{{ person.name }}</h3>
          <span class="person-role">
            <span class="role-dot" [style.background]="person.color"></span>
            {{ person.role }}
          </span>
        </div>

        <!-- Progress Bar -->
        <div class="card-progress">
          <div class="progress-info">
            <span class="progress-text">Progreso</span>
            <span class="progress-percent" [style.color]="person.color">{{ stats.progress }}%</span>
          </div>
          <div class="progress-bar-track">
            <div class="progress-bar-fill"
                 [style.width.%]="stats.progress"
                 [style.background]="'linear-gradient(90deg, ' + person.gradientFrom + ', ' + person.gradientTo + ')'">
            </div>
          </div>
        </div>

        <!-- Task Chips -->
        <div class="task-chips">
          <div class="chip chip-pending">
            <span class="chip-dot"></span>
            {{ stats.pending }} pendientes
          </div>
          <div class="chip chip-progress">
            <span class="chip-dot"></span>
            {{ stats.inProgress }} en curso
          </div>
        </div>

        <!-- CTA Button -->
        <button class="view-tasks-btn" (click)="viewTasks.emit(person); $event.stopPropagation()"
                [id]="'btn-view-tasks-' + person.id"
                [style.background]="'linear-gradient(135deg, ' + person.gradientFrom + ', ' + person.gradientTo + ')'">
          <span>Ver tareas</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
            <line x1="5" y1="12" x2="19" y2="12"></line>
            <polyline points="12 5 19 12 12 19"></polyline>
          </svg>
        </button>

      </div>
    </div>
  `,
  styles: [`
    .person-card {
      position: relative;
      border-radius: 20px;
      background: #141929;
      border: 1px solid rgba(255,255,255,0.06);
      cursor: pointer;
      transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1),
                  box-shadow 0.3s ease,
                  border-color 0.3s ease;
      overflow: hidden;
    }

    .person-card:hover {
      transform: translateY(-8px) scale(1.01);
      border-color: rgba(108, 99, 255, 0.3);
      box-shadow: 0 20px 50px rgba(0,0,0,0.4),
                  0 0 40px rgba(108, 99, 255, 0.15);
    }

    .card-glow {
      position: absolute;
      inset: 0;
      background: linear-gradient(135deg, rgba(108, 99, 255, 0.08), rgba(34, 211, 238, 0.04));
      opacity: 0;
      transition: opacity 0.3s ease;
      pointer-events: none;
    }

    .person-card:hover .card-glow {
      opacity: 1;
    }

    .card-inner {
      position: relative;
      padding: 24px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      z-index: 1;
    }

    /* Top Row */
    .card-top {
      display: flex;
      align-items: center;
      justify-content: space-between;
    }

    .avatar-wrapper {
      position: relative;
    }

    .avatar {
      width: 72px;
      height: 72px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid rgba(255,255,255,0.1);
      transition: transform 0.3s, box-shadow 0.3s;
    }

    .person-card:hover .avatar {
      transform: scale(1.05);
      box-shadow: 0 8px 24px rgba(0,0,0,0.3);
    }

    .avatar-emoji {
      font-size: 2rem;
      line-height: 1;
      filter: drop-shadow(0 2px 4px rgba(0,0,0,0.3));
    }

    .status-indicator {
      position: absolute;
      bottom: 3px;
      right: 3px;
      width: 14px;
      height: 14px;
      border-radius: 50%;
      border: 2px solid #141929;
    }

    .status-indicator.active { background: #34d399; box-shadow: 0 0 8px rgba(52, 211, 153, 0.6); }
    .status-indicator.busy { background: #fbbf24; box-shadow: 0 0 8px rgba(251, 191, 36, 0.6); }
    .status-indicator.away { background: #94a3b8; }

    .quick-stats {
      display: flex;
      align-items: center;
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.06);
      border-radius: 12px;
      padding: 10px 14px;
      gap: 0;
    }

    .quick-stat {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 0 10px;
    }

    .qs-value {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 1.2rem;
      font-weight: 700;
      color: #f0f4ff;
      line-height: 1;
    }

    .qs-label {
      font-size: 0.65rem;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.04em;
      margin-top: 2px;
    }

    .quick-stat-divider {
      width: 1px;
      height: 28px;
      background: rgba(255,255,255,0.06);
    }

    /* Person Info */
    .card-info {}

    .person-name {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 1.15rem;
      font-weight: 700;
      color: #f0f4ff;
      margin-bottom: 6px;
    }

    .person-role {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.8rem;
      color: #94a3b8;
      font-weight: 500;
    }

    .role-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      flex-shrink: 0;
    }

    /* Progress */
    .card-progress {}

    .progress-info {
      display: flex;
      justify-content: space-between;
      font-size: 0.75rem;
      margin-bottom: 8px;
    }

    .progress-text {
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .progress-percent {
      font-weight: 700;
      font-family: 'Space Grotesk', sans-serif;
    }

    .progress-bar-track {
      height: 5px;
      background: rgba(255,255,255,0.05);
      border-radius: 99px;
      overflow: hidden;
    }

    .progress-bar-fill {
      height: 100%;
      border-radius: 99px;
      transition: width 0.8s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    /* Task Chips */
    .task-chips {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
    }

    .chip {
      display: flex;
      align-items: center;
      gap: 5px;
      padding: 5px 10px;
      border-radius: 99px;
      font-size: 0.72rem;
      font-weight: 500;
    }

    .chip-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
    }

    .chip-pending {
      background: rgba(148, 163, 184, 0.08);
      color: #94a3b8;
      border: 1px solid rgba(148, 163, 184, 0.15);
    }
    .chip-pending .chip-dot { background: #94a3b8; }

    .chip-progress {
      background: rgba(251, 191, 36, 0.08);
      color: #fbbf24;
      border: 1px solid rgba(251, 191, 36, 0.15);
    }
    .chip-progress .chip-dot { background: #fbbf24; }

    /* Button */
    .view-tasks-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 8px;
      width: 100%;
      padding: 13px;
      border: none;
      border-radius: 12px;
      color: white;
      font-size: 0.875rem;
      font-weight: 600;
      cursor: pointer;
      font-family: 'Inter', sans-serif;
      transition: all 0.25s;
      box-shadow: 0 4px 14px rgba(0,0,0,0.3);
    }

    .view-tasks-btn:hover {
      transform: scale(1.02);
      box-shadow: 0 6px 20px rgba(0,0,0,0.4);
      filter: brightness(1.1);
    }

    .view-tasks-btn:active {
      transform: scale(0.98);
    }

    .view-tasks-btn svg {
      transition: transform 0.2s;
    }

    .view-tasks-btn:hover svg {
      transform: translateX(3px);
    }
  `]
})
export class PersonCardComponent {
  @Input() person!: Person;
  @Output() viewTasks = new EventEmitter<Person>();

  private taskService = inject(TaskService);

  get stats() {
    return this.taskService.getTaskStats(this.person);
  }

  getActivityClass(): string {
    const inProgress = this.taskService.getTaskStats(this.person).inProgress;
    if (inProgress > 0) return 'active';
    if (this.stats.pending > 0) return 'busy';
    return 'away';
  }
}
