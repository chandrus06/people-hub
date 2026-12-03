import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { environment } from '../../../environments/environment.development';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AttendanceService {
  private apiUrl = environment.apiUrl;
  constructor(private http: HttpClient) {}

  getAllWorkingHrs(empId: string) {
    return this.http.post<any>(
      `${this.apiUrl}/time-tracking/getallworkinghours`,
      {
        empId,
      },
    );
  }
}
