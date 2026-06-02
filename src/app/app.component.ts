import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { TaskService } from './services/task.service';
import { Person } from './models/task.model';
import { PersonCardComponent } from './components/person-card/person-card.component';
import { TaskModalComponent } from './components/task-modal/task-modal.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, PersonCardComponent, TaskModalComponent],
  template: `
    <div class="app-wrapper">

      <!-- Animated Background -->
      <div class="bg-orbs">
        <div class="orb orb-1"></div>
        <div class="orb orb-2"></div>
        <div class="orb orb-3"></div>
        <div class="orb orb-4"></div>
      </div>

      <!-- Navigation Header -->
      <header class="app-header">
        <div class="header-inner">
          <div class="logo">
            <div class="logo-icon">
              <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5">
                <path d="M9 11l3 3L22 4"></path>
                <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"></path>
              </svg>
            </div>
            <span class="logo-text">TaskFlow</span>
          </div>

          <nav class="header-nav">
            <div class="nav-pill active">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <rect x="3" y="3" width="7" height="7"></rect>
                <rect x="14" y="3" width="7" height="7"></rect>
                <rect x="3" y="14" width="7" height="7"></rect>
                <rect x="14" y="14" width="7" height="7"></rect>
              </svg>
              Equipo
            </div>
          </nav>

          <div class="header-right">
            <div class="global-stats">
              <div class="gs-item">
                <span class="gs-num">{{ totalTasks() }}</span>
                <span class="gs-label">tareas</span>
              </div>
              <div class="gs-divider"></div>
              <div class="gs-item">
                <span class="gs-num" style="color:#34d399">{{ completedTasks() }}</span>
                <span class="gs-label">completadas</span>
              </div>
            </div>
            <div class="header-date">
              {{ currentDate }}
            </div>
          </div>
        </div>
      </header>

      <!-- Hero Section -->
      <section class="hero-section">
        <div class="hero-badge">
          <span class="badge-dot"></span>
          Gestión de Equipo
        </div>
        <h1 class="hero-title">
          Tu equipo,
          <span class="title-gradient">organizado.</span>
        </h1>
        <p class="hero-subtitle">
          Visualiza el progreso de cada miembro, gestiona tareas pendientes
          y mantén al equipo sincronizado en tiempo real.
        </p>
        <div class="hero-stats">
          <div class="hero-stat">
            <strong>{{ people().length }}</strong>
            <span>miembros</span>
          </div>
          <div class="hero-stat-sep">·</div>
          <div class="hero-stat">
            <strong>{{ totalTasks() }}</strong>
            <span>tareas totales</span>
          </div>
          <div class="hero-stat-sep">·</div>
          <div class="hero-stat">
            <strong>{{ overallProgress() }}%</strong>
            <span>completado</span>
          </div>
        </div>
      </section>

      <!-- Team Overview Bar -->
      <div class="overview-bar">
        <div class="overview-inner">
          <div class="overview-progress-track">
            <div class="overview-progress-fill" [style.width.%]="overallProgress()"></div>
          </div>
          <div class="overview-breakdown">
            <span class="breakdown-item pending">
              <span class="bd-dot"></span>
              {{ pendingTasks() }} pendientes
            </span>
            <span class="breakdown-item in-progress">
              <span class="bd-dot"></span>
              {{ inProgressTasks() }} en progreso
            </span>
            <span class="breakdown-item completed">
              <span class="bd-dot"></span>
              {{ completedTasks() }} completadas
            </span>
          </div>
        </div>
      </div>

      <!-- Main Content -->
      <main class="main-content">

        <!-- Section Title -->
        <div class="section-header">
          <div>
            <h2 class="section-title">Miembros del Equipo</h2>
            <p class="section-sub">Haz clic en una tarjeta para ver y gestionar las tareas</p>
          </div>
          <div class="filter-chips">
            <button class="filter-chip" [class.active]="activeFilter() === 'all'" (click)="setFilter('all')" id="filter-all">Todos</button>
            <button class="filter-chip" [class.active]="activeFilter() === 'busy'" (click)="setFilter('busy')" id="filter-busy">Con tareas</button>
            <button class="filter-chip" [class.active]="activeFilter() === 'done'" (click)="setFilter('done')" id="filter-done">Completaron</button>
          </div>
        </div>

        <!-- People Grid -->
        <div class="people-grid">
          <app-person-card
            *ngFor="let person of filteredPeople(); trackBy: trackById"
            [person]="person"
            (viewTasks)="openModal($event)"
            class="card-anim"
            [style.animation-delay]="getAnimDelay(person.id)">
          </app-person-card>
        </div>

        <!-- Empty State -->
        <div *ngIf="filteredPeople().length === 0" class="empty-filter">
          <div class="empty-filter-icon">🔍</div>
          <p>No hay miembros que coincidan con el filtro</p>
          <button class="reset-filter-btn" (click)="setFilter('all')">Ver todos</button>
        </div>

      </main>

      <!-- Footer -->
      <footer class="app-footer">
        <div class="footer-inner">
          <div class="footer-logo">
            <span class="footer-icon">✅</span>
            <span>TaskFlow</span>
          </div>
          <p class="footer-text">Proyecto Final — Angular {{ angularVersion }}</p>
          <div class="footer-links">
            <span class="footer-tech">Angular 21</span>
            <span class="footer-sep">·</span>
            <span class="footer-tech">TypeScript</span>
            <span class="footer-sep">·</span>
            <span class="footer-tech">Signals</span>
          </div>
        </div>
      </footer>

    </div>

    <!-- Task Modal -->
    <app-task-modal
      *ngIf="selectedPerson()"
      [person]="selectedPerson()!"
      (close)="closeModal()">
    </app-task-modal>
  `,
  styles: [`
    .app-wrapper {
      min-height: 100vh;
      position: relative;
      overflow-x: hidden;
    }

    /* ===== Background Orbs ===== */
    .bg-orbs {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 0;
      overflow: hidden;
    }

    .orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(80px);
      animation: floatOrb 20s ease-in-out infinite;
    }

    .orb-1 {
      width: 400px;
      height: 400px;
      background: radial-gradient(circle, rgba(108, 99, 255, 0.12), transparent 70%);
      top: -100px;
      left: -100px;
      animation-duration: 25s;
    }

    .orb-2 {
      width: 300px;
      height: 300px;
      background: radial-gradient(circle, rgba(34, 211, 238, 0.08), transparent 70%);
      top: 30%;
      right: -50px;
      animation-duration: 20s;
      animation-delay: -10s;
    }

    .orb-3 {
      width: 350px;
      height: 350px;
      background: radial-gradient(circle, rgba(244, 114, 182, 0.07), transparent 70%);
      bottom: 10%;
      left: 20%;
      animation-duration: 22s;
      animation-delay: -5s;
    }

    .orb-4 {
      width: 250px;
      height: 250px;
      background: radial-gradient(circle, rgba(52, 211, 153, 0.06), transparent 70%);
      bottom: 30%;
      right: 25%;
      animation-duration: 18s;
      animation-delay: -15s;
    }

    @keyframes floatOrb {
      0%, 100% { transform: translate(0, 0) scale(1); }
      25% { transform: translate(30px, -20px) scale(1.05); }
      50% { transform: translate(-20px, 30px) scale(0.95); }
      75% { transform: translate(10px, -10px) scale(1.02); }
    }

    /* ===== Header ===== */
    .app-header {
      position: sticky;
      top: 0;
      z-index: 100;
      background: rgba(10, 14, 26, 0.8);
      backdrop-filter: blur(20px);
      -webkit-backdrop-filter: blur(20px);
      border-bottom: 1px solid rgba(255,255,255,0.06);
    }

    .header-inner {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px;
      height: 64px;
      display: flex;
      align-items: center;
      gap: 24px;
    }

    .logo {
      display: flex;
      align-items: center;
      gap: 10px;
      text-decoration: none;
    }

    .logo-icon {
      width: 36px;
      height: 36px;
      border-radius: 10px;
      background: linear-gradient(135deg, #6c63ff, #a78bfa);
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      box-shadow: 0 4px 12px rgba(108, 99, 255, 0.3);
    }

    .logo-text {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 1.2rem;
      font-weight: 700;
      color: #f0f4ff;
      letter-spacing: -0.02em;
    }

    .header-nav {
      flex: 1;
      display: flex;
      gap: 4px;
    }

    .nav-pill {
      display: flex;
      align-items: center;
      gap: 6px;
      padding: 7px 14px;
      border-radius: 8px;
      font-size: 0.85rem;
      font-weight: 500;
      color: #94a3b8;
      cursor: pointer;
      transition: all 0.2s;
    }

    .nav-pill.active {
      background: rgba(108, 99, 255, 0.15);
      color: #a78bfa;
    }

    .header-right {
      display: flex;
      align-items: center;
      gap: 16px;
    }

    .global-stats {
      display: flex;
      align-items: center;
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.06);
      border-radius: 10px;
      padding: 8px 14px;
      gap: 0;
    }

    .gs-item {
      display: flex;
      flex-direction: column;
      align-items: center;
      padding: 0 10px;
    }

    .gs-num {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 1rem;
      font-weight: 700;
      color: #f0f4ff;
      line-height: 1;
    }

    .gs-label {
      font-size: 0.6rem;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .gs-divider {
      width: 1px;
      height: 24px;
      background: rgba(255,255,255,0.06);
    }

    .header-date {
      font-size: 0.78rem;
      color: #64748b;
      white-space: nowrap;
    }

    /* ===== Hero ===== */
    .hero-section {
      position: relative;
      z-index: 1;
      max-width: 1200px;
      margin: 0 auto;
      padding: 64px 24px 40px;
      text-align: center;
    }

    .hero-badge {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      background: rgba(108, 99, 255, 0.12);
      border: 1px solid rgba(108, 99, 255, 0.25);
      border-radius: 99px;
      padding: 6px 16px;
      font-size: 0.8rem;
      color: #a78bfa;
      font-weight: 500;
      margin-bottom: 24px;
      animation: fadeInUp 0.5s ease;
    }

    .badge-dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: #a78bfa;
      animation: pulse 2s ease-in-out infinite;
    }

    @keyframes pulse {
      0%, 100% { opacity: 1; transform: scale(1); }
      50% { opacity: 0.5; transform: scale(0.8); }
    }

    .hero-title {
      font-family: 'Space Grotesk', sans-serif;
      font-size: clamp(2.2rem, 5vw, 3.8rem);
      font-weight: 800;
      color: #f0f4ff;
      line-height: 1.1;
      letter-spacing: -0.03em;
      margin-bottom: 16px;
      animation: fadeInUp 0.5s ease 0.1s both;
    }

    .title-gradient {
      background: linear-gradient(135deg, #6c63ff, #a78bfa, #22d3ee);
      background-size: 200% 200%;
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
      animation: gradientShift 4s ease infinite;
    }

    @keyframes gradientShift {
      0% { background-position: 0% 50%; }
      50% { background-position: 100% 50%; }
      100% { background-position: 0% 50%; }
    }

    .hero-subtitle {
      font-size: 1.05rem;
      color: #94a3b8;
      max-width: 500px;
      margin: 0 auto 28px;
      line-height: 1.7;
      animation: fadeInUp 0.5s ease 0.2s both;
    }

    .hero-stats {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 12px;
      animation: fadeInUp 0.5s ease 0.3s both;
    }

    .hero-stat {
      display: flex;
      flex-direction: column;
      align-items: center;
    }

    .hero-stat strong {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 1.6rem;
      font-weight: 700;
      background: linear-gradient(135deg, #6c63ff, #a78bfa);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      background-clip: text;
    }

    .hero-stat span {
      font-size: 0.75rem;
      color: #64748b;
      text-transform: uppercase;
      letter-spacing: 0.05em;
    }

    .hero-stat-sep {
      font-size: 1.5rem;
      color: rgba(255,255,255,0.1);
    }

    /* ===== Overview Bar ===== */
    .overview-bar {
      position: relative;
      z-index: 1;
      max-width: 1200px;
      margin: 0 auto 40px;
      padding: 0 24px;
    }

    .overview-inner {
      background: rgba(255,255,255,0.03);
      border: 1px solid rgba(255,255,255,0.06);
      border-radius: 14px;
      padding: 16px 20px;
      display: flex;
      flex-direction: column;
      gap: 10px;
    }

    .overview-progress-track {
      height: 4px;
      background: rgba(255,255,255,0.05);
      border-radius: 99px;
      overflow: hidden;
    }

    .overview-progress-fill {
      height: 100%;
      background: linear-gradient(90deg, #6c63ff, #a78bfa, #22d3ee);
      background-size: 200% 100%;
      border-radius: 99px;
      transition: width 1s ease;
      animation: shimmerBar 2s linear infinite;
    }

    @keyframes shimmerBar {
      0% { background-position: 200% 0; }
      100% { background-position: -200% 0; }
    }

    .overview-breakdown {
      display: flex;
      gap: 20px;
      flex-wrap: wrap;
    }

    .breakdown-item {
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 0.78rem;
      font-weight: 500;
    }

    .bd-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
    }

    .breakdown-item.pending { color: #94a3b8; }
    .breakdown-item.pending .bd-dot { background: #94a3b8; }
    .breakdown-item.in-progress { color: #fbbf24; }
    .breakdown-item.in-progress .bd-dot { background: #fbbf24; }
    .breakdown-item.completed { color: #34d399; }
    .breakdown-item.completed .bd-dot { background: #34d399; }

    /* ===== Main Content ===== */
    .main-content {
      position: relative;
      z-index: 1;
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 24px 80px;
    }

    .section-header {
      display: flex;
      align-items: flex-start;
      justify-content: space-between;
      margin-bottom: 28px;
      gap: 16px;
      flex-wrap: wrap;
    }

    .section-title {
      font-family: 'Space Grotesk', sans-serif;
      font-size: 1.4rem;
      font-weight: 700;
      color: #f0f4ff;
      margin-bottom: 4px;
    }

    .section-sub {
      font-size: 0.8rem;
      color: #64748b;
    }

    .filter-chips {
      display: flex;
      gap: 8px;
    }

    .filter-chip {
      padding: 8px 16px;
      border-radius: 99px;
      background: rgba(255,255,255,0.04);
      border: 1px solid rgba(255,255,255,0.06);
      color: #94a3b8;
      font-size: 0.8rem;
      font-weight: 500;
      cursor: pointer;
      font-family: 'Inter', sans-serif;
      transition: all 0.2s;
    }

    .filter-chip:hover {
      background: rgba(255,255,255,0.08);
      color: #f0f4ff;
    }

    .filter-chip.active {
      background: rgba(108, 99, 255, 0.15);
      border-color: rgba(108, 99, 255, 0.3);
      color: #a78bfa;
    }

    /* ===== People Grid ===== */
    .people-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 20px;
    }

    .card-anim {
      animation: cardSlideIn 0.5s cubic-bezier(0.34, 1.56, 0.64, 1) both;
    }

    @keyframes cardSlideIn {
      from { opacity: 0; transform: translateY(24px) scale(0.95); }
      to { opacity: 1; transform: translateY(0) scale(1); }
    }

    /* Empty State */
    .empty-filter {
      text-align: center;
      padding: 60px 20px;
      color: #94a3b8;
    }

    .empty-filter-icon {
      font-size: 3rem;
      margin-bottom: 12px;
    }

    .empty-filter p {
      margin-bottom: 16px;
    }

    .reset-filter-btn {
      padding: 10px 20px;
      background: rgba(108, 99, 255, 0.15);
      border: 1px solid rgba(108, 99, 255, 0.3);
      color: #a78bfa;
      border-radius: 8px;
      cursor: pointer;
      font-family: 'Inter', sans-serif;
      font-size: 0.875rem;
      transition: all 0.2s;
    }

    .reset-filter-btn:hover {
      background: rgba(108, 99, 255, 0.25);
    }

    /* ===== Footer ===== */
    .app-footer {
      position: relative;
      z-index: 1;
      border-top: 1px solid rgba(255,255,255,0.05);
      background: rgba(10, 14, 26, 0.6);
    }

    .footer-inner {
      max-width: 1200px;
      margin: 0 auto;
      padding: 20px 24px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
      flex-wrap: wrap;
    }

    .footer-logo {
      display: flex;
      align-items: center;
      gap: 8px;
      font-family: 'Space Grotesk', sans-serif;
      font-weight: 600;
      color: #f0f4ff;
    }

    .footer-icon {
      font-size: 1.2rem;
    }

    .footer-text {
      font-size: 0.8rem;
      color: #64748b;
    }

    .footer-links {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .footer-tech {
      font-size: 0.75rem;
      color: #94a3b8;
      background: rgba(255,255,255,0.04);
      padding: 4px 10px;
      border-radius: 99px;
      border: 1px solid rgba(255,255,255,0.06);
    }

    .footer-sep {
      color: rgba(255,255,255,0.15);
    }

    @keyframes fadeInUp {
      from { opacity: 0; transform: translateY(20px); }
      to { opacity: 1; transform: translateY(0); }
    }

    /* ===== Responsive ===== */
    @media (max-width: 768px) {
      .header-date { display: none; }
      .global-stats { display: none; }
      .section-header { flex-direction: column; }
      .people-grid { grid-template-columns: 1fr; }
      .hero-section { padding: 40px 16px 28px; }
      .main-content { padding: 0 16px 60px; }
      .overview-bar { padding: 0 16px; }
    }

    @media (max-width: 480px) {
      .filter-chips { gap: 6px; }
      .filter-chip { padding: 6px 12px; font-size: 0.75rem; }
    }
  `]
})
export class AppComponent {
  private taskService = inject(TaskService);

  title = 'TaskFlow';
  angularVersion = '21';
  currentDate = new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' });

  people = this.taskService.people;
  selectedPerson = signal<Person | null>(null);
  activeFilter = signal<'all' | 'busy' | 'done'>('all');

  totalTasks = () => this.people().reduce((acc, p) => acc + p.tasks.length, 0);
  completedTasks = () => this.people().reduce((acc, p) => acc + p.tasks.filter(t => t.status === 'completada').length, 0);
  pendingTasks = () => this.people().reduce((acc, p) => acc + p.tasks.filter(t => t.status === 'pendiente').length, 0);
  inProgressTasks = () => this.people().reduce((acc, p) => acc + p.tasks.filter(t => t.status === 'en-progreso').length, 0);
  overallProgress = () => {
    const total = this.totalTasks();
    if (total === 0) return 0;
    return Math.round((this.completedTasks() / total) * 100);
  };

  filteredPeople = () => {
    const filter = this.activeFilter();
    const people = this.people();
    if (filter === 'busy') return people.filter(p => p.tasks.some(t => t.status !== 'completada'));
    if (filter === 'done') return people.filter(p => p.tasks.length > 0 && p.tasks.every(t => t.status === 'completada'));
    return people;
  };

  setFilter(f: 'all' | 'busy' | 'done') {
    this.activeFilter.set(f);
  }

  openModal(person: Person): void {
    this.selectedPerson.set(person);
    document.body.style.overflow = 'hidden';
  }

  closeModal(): void {
    this.selectedPerson.set(null);
    document.body.style.overflow = '';
  }

  getAnimDelay(id: number): string {
    return `${(id - 1) * 0.08}s`;
  }

  trackById(index: number, person: Person): number {
    return person.id;
  }
}
