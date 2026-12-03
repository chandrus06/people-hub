import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { ToasterService } from '../../core/services/toaster.service';
import { AttendanceService } from './attendance.service';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [CommonModule, ButtonModule, ToastModule],
  templateUrl: './attendance.component.html',
  styleUrl: './attendance.component.scss',
  providers: [AttendanceService],
})
export class AttendanceComponent implements OnInit, OnDestroy {
  inTime: Date | null = null;
  outTime: Date | null = null;
  totalWorkedMilliseconds: number = 0;
  totalRequiredMilliseconds: number = 9 * 60 * 60 * 1000; // 9 hours
  timer: any;

  // New mockup data
  user = {
    name: 'Alex Rivera',
    department: 'Product Engineering',
  };

  stats = [
    {
      title: 'Days Present',
      value: '18 / 22',
      subtitle: 'Current Month',
      iconClass: 'pi pi-check-circle',
      colorClass: 'green',
    },
    {
      title: 'Total Hours',
      value: '162.5h',
      subtitle: '+12% vs last month',
      iconClass: 'pi pi-clock',
      colorClass: 'blue',
    },
    {
      title: 'Avg. Daily Hours',
      value: '8h 45m',
      subtitle: 'Standard: 9h',
      iconClass: 'pi pi-history',
      colorClass: 'purple',
    },
    {
      title: 'Late Arrivals',
      value: '02',
      subtitle: 'Threshold: 03',
      iconClass: 'pi pi-exclamation-circle',
      colorClass: 'orange',
    },
  ];

  attendanceRecords: any = [];

  constructor(
    private toastService: ToasterService,
    private attendanceService: AttendanceService,
  ) {}

  ngOnInit() {
    if (typeof localStorage !== 'undefined') {
      const savedInTime = localStorage.getItem('inTime');
      if (savedInTime) {
        this.inTime = new Date(savedInTime);
        this.startTimer();
      }
    }
    this.getMonthlyHours();
  }

  getMonthlyHours() {
    const empId = 'EMP001';

    const currentDate = new Date();

    this.attendanceService.getAllWorkingHrs(empId).subscribe({
      next: (response) => {
        console.log('Monthly working hours:', response);
        this.attendanceRecords = response.timeTracking;
      },
      error: (error) => {
        console.log(error);
      },
    });
  }

  ngOnDestroy() {
    if (this.timer) {
      clearInterval(this.timer);
    }
  }

  punchIn() {
    if (!this.inTime) {
      this.inTime = new Date();
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('inTime', this.inTime.toISOString());
      }
      this.startTimer();
      this.toastService.showSuccess('Punched in successfully!', 3000);
    }
  }

  punchOut() {
    if (this.inTime && !this.outTime) {
      this.outTime = new Date();
      clearInterval(this.timer);
      this.calculateTime();
      if (typeof localStorage !== 'undefined') {
        localStorage.removeItem('inTime');
      }
      this.toastService.showSuccess('Punched out successfully!', 3000);
    }
  }

  startTimer() {
    this.timer = setInterval(() => {
      this.calculateTime();
    }, 1000);
  }

  calculateTime() {
    if (this.inTime) {
      const now = this.outTime ? this.outTime : new Date();
      this.totalWorkedMilliseconds = now.getTime() - this.inTime.getTime();
    }
  }

  get formattedWorkedTime(): string {
    const hours = Math.floor(this.totalWorkedMilliseconds / (1000 * 60 * 60));
    const minutes = Math.floor(
      (this.totalWorkedMilliseconds % (1000 * 60 * 60)) / (1000 * 60),
    );
    const seconds = Math.floor(
      (this.totalWorkedMilliseconds % (1000 * 60)) / 1000,
    );
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  }
}
