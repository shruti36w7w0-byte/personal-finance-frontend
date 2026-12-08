import { AfterViewInit, Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Chart, registerables } from 'chart.js';
import { DashboardService } from '../../core/services/dashboard.service';
import { DashboardData, DashboardStatistics } from '../../core/models/dashboard.model';

Chart.register(...registerables);

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.css',
})
export class DashboardComponent implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('trendCanvas') trendCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('categoryCanvas') categoryCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('budgetCanvas') budgetCanvas!: ElementRef<HTMLCanvasElement>;
  @ViewChild('paymentCanvas') paymentCanvas!: ElementRef<HTMLCanvasElement>;

  months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
  ];

  selectedMonth = new Date().getMonth() + 1;
  selectedYear = new Date().getFullYear();

  dashboard: DashboardData | null = null;
  statistics: DashboardStatistics | null = null;
  loading = false;
  errorMessage = '';

  private charts: Chart[] = [];
  private viewReady = false;

  constructor(private dashboardService: DashboardService) {}

  ngOnInit(): void {
    this.load();
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    if (this.statistics) {
      this.renderCharts();
    }
  }

  ngOnDestroy(): void {
    this.charts.forEach((c) => c.destroy());
  }

  changePeriod(): void {
    this.load();
  }

  load(): void {
    this.loading = true;
    this.errorMessage = '';

    this.dashboardService.getSummary(this.selectedMonth, this.selectedYear).subscribe({
      next: (res) => (this.dashboard = res.data),
      error: () => (this.errorMessage = 'Unable to load dashboard summary.'),
    });

    this.dashboardService.getStatistics(this.selectedMonth, this.selectedYear).subscribe({
      next: (res) => {
        this.statistics = res.data;
        this.loading = false;
        if (this.viewReady) {
          setTimeout(() => this.renderCharts());
        }
      },
      error: () => {
        this.loading = false;
        this.errorMessage = 'Unable to load dashboard statistics.';
      },
    });
  }

  private renderCharts(): void {
    this.charts.forEach((c) => c.destroy());
    this.charts = [];
    if (!this.statistics) return;

    const trend = this.statistics.income_vs_expense_trend;
    this.charts.push(
      new Chart(this.trendCanvas.nativeElement, {
        type: 'line',
        data: {
          labels: trend.map((t) => `Day ${t.day}`),
          datasets: [
            { label: 'Income', data: trend.map((t) => t.income), borderColor: '#16a34a', backgroundColor: 'rgba(22,163,74,0.1)', tension: 0.3 },
            { label: 'Expense', data: trend.map((t) => t.expense), borderColor: '#dc2626', backgroundColor: 'rgba(220,38,38,0.1)', tension: 0.3 },
          ],
        },
        options: { responsive: true, maintainAspectRatio: false },
      })
    );

    const byCategory = this.statistics.expense_by_category;
    this.charts.push(
      new Chart(this.categoryCanvas.nativeElement, {
        type: 'doughnut',
        data: {
          labels: byCategory.map((c) => c.category),
          datasets: [{
            data: byCategory.map((c) => c.total),
            backgroundColor: ['#4f46e5', '#7c3aed', '#0ea5e9', '#16a34a', '#d97706', '#dc2626', '#db2777', '#65a30d'],
          }],
        },
        options: { responsive: true, maintainAspectRatio: false },
      })
    );

    const budgetVsActual = this.statistics.budget_vs_actual;
    this.charts.push(
      new Chart(this.budgetCanvas.nativeElement, {
        type: 'bar',
        data: {
          labels: budgetVsActual.map((b) => b.category || 'Unknown'),
          datasets: [
            { label: 'Budget', data: budgetVsActual.map((b) => b.budget), backgroundColor: '#a5b4fc' },
            { label: 'Actual', data: budgetVsActual.map((b) => b.actual), backgroundColor: '#4f46e5' },
          ],
        },
        options: { responsive: true, maintainAspectRatio: false },
      })
    );

    const payment = this.statistics.payment_mode_distribution;
    this.charts.push(
      new Chart(this.paymentCanvas.nativeElement, {
        type: 'pie',
        data: {
          labels: payment.map((p) => p.payment_mode),
          datasets: [{
            data: payment.map((p) => p.total),
            backgroundColor: ['#4f46e5', '#0ea5e9', '#16a34a', '#d97706', '#dc2626', '#db2777', '#65a30d'],
          }],
        },
        options: { responsive: true, maintainAspectRatio: false },
      })
    );
  }
}
