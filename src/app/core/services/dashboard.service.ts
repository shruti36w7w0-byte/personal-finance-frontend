import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiResponse } from '../models/api-response.model';
import { DashboardData, DashboardStatistics } from '../models/dashboard.model';

@Injectable({ providedIn: 'root' })
export class DashboardService {
  private readonly baseUrl = `${environment.apiUrl}/dashboard`;

  constructor(private http: HttpClient) {}

  getSummary(month: number, year: number): Observable<ApiResponse<DashboardData>> {
    const params = new HttpParams().set('month', month).set('year', year);
    return this.http.get<ApiResponse<DashboardData>>(this.baseUrl, { params });
  }

  getStatistics(month: number, year: number): Observable<ApiResponse<DashboardStatistics>> {
    const params = new HttpParams().set('month', month).set('year', year);
    return this.http.get<ApiResponse<DashboardStatistics>>(`${this.baseUrl}/statistics`, { params });
  }
}
