import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class DashboardService {
  private apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: object,
  ) {}

  private getHeaders(): HttpHeaders {
    let headers = new HttpHeaders();
    if (isPlatformBrowser(this.platformId)) {
      const token = localStorage.getItem('token');
      if (token) {
        headers = headers.set('Authorization', `Bearer ${token}`);
      }
    }
    return headers;
  }

  private punch(endpoint: string, payload: { empId: string }): Observable<any> {
    return this.http.post<any>(
      `${this.apiUrl}/time-tracking/${endpoint}`,
      payload,
      {
        headers: this.getHeaders(),
      },
    );
  }

  onSignInTime(payload: { empId: string }): Observable<any> {
    return this.punch('punch-in', payload);
  }

  onSignOutTime(payload: { empId: string }): Observable<any> {
    return this.punch('punch-out', payload);
  }
}
