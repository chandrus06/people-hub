import {
  Component,
  Inject,
  OnDestroy,
  OnInit,
  PLATFORM_ID,
} from '@angular/core';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { ProgressBarModule } from 'primeng/progressbar';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { ChartModule } from 'primeng/chart';
import { DashboardService } from './dashboard.service';
import { ToasterService } from '../../core/services/toaster.service';
@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    CardModule,
    ButtonModule,
    ProgressBarModule,
    ChartModule,
  ],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss',
  providers: [DashboardService],
})
export class DashboardComponent implements OnInit, OnDestroy {
  currentTime = new Date();
  inTimeDate: Date | null = null;
  outTimeDate: Date | null = null;
  workedDurationText = '0h 00m';
  isSignedIn: boolean = false;

  private attendanceTimer: ReturnType<typeof setInterval> | null = null;

  attendanceStats = {
    inTime: '--:-- AM',
    outTime: '--:-- PM',
    status: 'NOT MARKED',
    workedHours: 0,
    totalHours: 8,
  };

  leaveBalance = {
    annual: { used: 5, total: 20 },
    sick: { used: 2, total: 10 },
  };

  recentTasks = [
    {
      name: 'Update Dashboard UI',
      status: 'IN PROGRESS',
      progress: 60,
      colorClass: 'in-progress',
    },
    {
      name: 'API Integration for Leaves',
      status: 'PENDING',
      progress: 0,
      colorClass: 'pending',
    },
    {
      name: 'Fix Login Bug',
      status: 'COMPLETED',
      progress: 100,
      colorClass: 'completed',
    },
  ];

  activeProjects = [
    {
      name: 'HR Management Sys',
      role: 'Frontend Developer',
      deadline: 'Oct 15',
    },
    { name: 'Employee Portal', role: 'Full Stack', deadline: 'Nov 01' },
  ];

  performanceTrend = {
    title: 'Performance Trend',
    description: 'Your productivity is up by 12% this week. Keep it up!',
  };

  upcomingHoliday = {
    title: 'Upcoming Holidays',
    description: 'Diwali holidays are approaching (Oct 24 - Oct 26).',
  };

  get pendingTasksCount() {
    return this.recentTasks.filter((t) => t.status === 'PENDING').length;
  }

  barData: any;
  barOptions: any;
  pieData: any;
  pieOptions: any;

  constructor(
    private dashboardService: DashboardService,
    private toasterService: ToasterService,
    @Inject(PLATFORM_ID) private platformId: object,
  ) {}

  ngOnInit() {
    this.initCharts();
    this.restoreTodayAttendance();
  }

  ngOnDestroy() {
    this.stopAttendanceTimer();
  }

  initCharts() {
    const textColorSecondary = '#64748b';
    const surfaceBorder = '#e2e8f0';

    // Bar Chart Data (Weekly Hours)
    this.barData = {
      labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'],
      datasets: [
        {
          label: 'Hours Logged',
          backgroundColor: '#3b82f6',
          borderColor: '#3b82f6',
          data: [8, 7.5, 9, 8, 4.5],
          borderRadius: 4,
          barThickness: 24,
        },
      ],
    };

    this.barOptions = {
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
      },
      scales: {
        x: {
          ticks: { color: textColorSecondary, font: { size: 11 } },
          grid: { display: false, drawBorder: false },
        },
        y: {
          ticks: { color: textColorSecondary, font: { size: 11 }, stepSize: 2 },
          grid: { color: surfaceBorder, drawBorder: false, borderDash: [5, 5] },
          min: 0,
          max: 10,
        },
      },
    };

    // Doughnut Chart Data (Task Distribution)
    this.pieData = {
      labels: ['completed', 'in progress', 'pending'],
      datasets: [
        {
          data: [12, 5, 8],
          backgroundColor: ['#10b981', '#3b82f6', '#f59e0b'],
          hoverBackgroundColor: ['#059669', '#2563eb', '#d97706'],
          borderWidth: 0,
        },
      ],
    };

    this.pieOptions = {
      maintainAspectRatio: false,
      plugins: {
        legend: {
          position: 'bottom',
          labels: {
            color: textColorSecondary,
            usePointStyle: true,
            boxWidth: 8,
            font: { size: 11 },
          },
        },
      },
      cutout: '75%',
    };
  }

  get workedPercentage(): number {
    const elapsedMs = this.getElapsedWorkedMs();
    const totalMs = this.attendanceStats.totalHours * 3600000;
    if (totalMs <= 0) {
      return 0;
    }
    return Math.min(100, Math.max(0, (elapsedMs / totalMs) * 100));
  }

  private getElapsedWorkedMs(): number {
    if (!this.inTimeDate) {
      return 0;
    }
    const endTime = this.outTimeDate ? this.outTimeDate.getTime() : Date.now();
    return Math.max(0, endTime - this.inTimeDate.getTime());
  }

  private updateWorkedDuration(): void {
    const elapsedMs = this.getElapsedWorkedMs();
    const totalSeconds = Math.floor(elapsedMs / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;

    this.attendanceStats.workedHours = Number((elapsedMs / 3600000).toFixed(2));
    this.workedDurationText =
      this.inTimeDate && !this.outTimeDate
        ? `${hours}h ${minutes.toString().padStart(2, '0')}m ${seconds.toString().padStart(2, '0')}s`
        : `${hours}h ${minutes.toString().padStart(2, '0')}m`;
  }

  private formatTime(date: Date): string {
    return date.toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
  }

  private parseTimestamp(value: unknown, fallback: Date): Date {
    if (value instanceof Date && !isNaN(value.getTime())) {
      return value;
    }
    if (typeof value === 'string' || typeof value === 'number') {
      const parsed = new Date(value);
      if (!isNaN(parsed.getTime())) {
        return parsed;
      }
    }
    return fallback;
  }

  private getTodayKey(): string {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
  }

  private getAttendanceStorageKey(empId: string): string {
    return `dashboardAttendance_${empId}_${this.getTodayKey()}`;
  }

  private saveTodayAttendance(empId: string): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    localStorage.setItem(
      this.getAttendanceStorageKey(empId),
      JSON.stringify({
        inTime: this.inTimeDate ? this.inTimeDate.toISOString() : null,
        outTime: this.outTimeDate ? this.outTimeDate.toISOString() : null,
      }),
    );
  }

  private restoreTodayAttendance(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    const empId = this.getLoggedInEmpId();
    if (!empId) {
      return;
    }
    const saved = localStorage.getItem(this.getAttendanceStorageKey(empId));
    if (!saved) {
      return;
    }
    try {
      const data = JSON.parse(saved);
      if (data?.inTime) {
        const parsedIn = new Date(data.inTime);
        if (!isNaN(parsedIn.getTime())) {
          this.inTimeDate = parsedIn;
          this.attendanceStats.inTime = this.formatTime(parsedIn);
          this.attendanceStats.status = 'CHECKED IN';
        }
      }
      if (data?.outTime) {
        const parsedOut = new Date(data.outTime);
        if (!isNaN(parsedOut.getTime())) {
          this.outTimeDate = parsedOut;
          this.attendanceStats.outTime = this.formatTime(parsedOut);
        }

        if (this.attendanceStats.workedHours > 6) {
          this.attendanceStats.status = 'PRESENT';
        } else if (this.attendanceStats.workedHours < 6) {
          this.attendanceStats.status = 'Not Enough';
        }
      }
      this.updateWorkedDuration();
      if (this.inTimeDate && !this.outTimeDate) {
        this.startAttendanceTimer();
      }
    } catch {
      // Ignore malformed stored attendance state
    }
  }

  private startAttendanceTimer(): void {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }
    this.stopAttendanceTimer();
    this.attendanceTimer = setInterval(() => {
      this.updateWorkedDuration();
    }, 1000);
  }

  private stopAttendanceTimer(): void {
    if (this.attendanceTimer) {
      clearInterval(this.attendanceTimer);
      this.attendanceTimer = null;
    }
  }

  private getLoggedInEmpId(): string {
    if (!isPlatformBrowser(this.platformId)) {
      return '';
    }
    const storedUser = localStorage.getItem('loggedInUser');
    if (!storedUser) {
      return '';
    }
    try {
      const user = JSON.parse(storedUser);
      return user?.empId || user?.employeeId || '';
    } catch {
      return '';
    }
  }

  onInTimeClick() {
    const empId = this.getLoggedInEmpId();
    if (!empId) {
      this.toasterService.showWarn(
        'Employee ID not found. Please log in again.',
      );
      return;
    }

    this.dashboardService.onSignInTime({ empId }).subscribe({
      next: (res: any) => {
        const serverInTime =
          res?.inTime ||
          res?.punchInTime ||
          res?.data?.inTime ||
          res?.data?.punchInTime;
        const punchIn = this.parseTimestamp(serverInTime, new Date());

        this.inTimeDate = punchIn;
        this.outTimeDate = null;
        this.attendanceStats.inTime = this.formatTime(punchIn);
        this.attendanceStats.outTime = '--:-- PM';
        this.attendanceStats.status = 'CHECKED IN';
        this.updateWorkedDuration();
        this.startAttendanceTimer();
        this.saveTodayAttendance(empId);
        this.toasterService.showSuccess('Punched in successfully!');
      },
      error: (err: any) => {
        console.error(err);
        this.toasterService.showError(
          err?.error?.message || 'Failed to punch in.',
        );
      },
    });
  }

  onOutTimeClick() {
    const empId = this.getLoggedInEmpId();
    if (!empId) {
      this.toasterService.showWarn(
        'Employee ID not found. Please log in again.',
      );
      return;
    }
    if (!this.inTimeDate) {
      this.toasterService.showWarn(
        'Please punch in first before punching out.',
      );
      return;
    }

    this.dashboardService.onSignOutTime({ empId }).subscribe({
      next: (res: any) => {
        const serverOutTime =
          res?.outTime ||
          res?.punchOutTime ||
          res?.data?.outTime ||
          res?.data?.punchOutTime;
        const punchOut = this.parseTimestamp(serverOutTime, new Date());

        this.outTimeDate = punchOut;
        this.attendanceStats.outTime = this.formatTime(punchOut);
        this.attendanceStats.status = 'PRESENT';
        this.stopAttendanceTimer();
        this.updateWorkedDuration();
        this.saveTodayAttendance(empId);
        this.toasterService.showSuccess('Punched out successfully!');
      },
      error: (err: any) => {
        console.error(err);
        this.toasterService.showError(
          err?.error?.message || 'Failed to punch out.',
        );
      },
    });
  }
}
