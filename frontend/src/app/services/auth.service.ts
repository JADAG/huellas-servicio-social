import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, of } from 'rxjs';
import { map, tap, catchError, switchMap, filter, take } from 'rxjs/operators';
import { environment } from '../../environments/environment';
import { StudentService } from './student.service';
import { TokenService } from './token.service';
import { BackendStudent } from '../mappers/student.mapper';

export interface AuthUser {
  id: string;
  email: string;
  role: 'student' | 'admin' | 'volunteer';
}

interface AuthResponse {
  status: string;
  token: string;
  user: AuthUser;
}

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private studentService = inject(StudentService);
  private tokenService = inject(TokenService);
  private readonly baseUrl = `${environment.apiUrl}/auth`;

  private userSubject = new BehaviorSubject<AuthUser | null>(null);
  private authReadySubject = new BehaviorSubject<boolean>(false);
  user$ = this.userSubject.asObservable();

  constructor() {
    if (this.tokenService.isLoggedIn()) {
      this.loadMe().subscribe({
        complete: () => this.authReadySubject.next(true),
      });
    } else {
      this.authReadySubject.next(true);
    }
  }

  isLoggedIn(): Observable<boolean> {
    return this.authReadySubject.pipe(
      filter((ready) => ready),
      switchMap(() => this.user$.pipe(
        map((user) => user !== null)
      )),
      take(1)
    );
  }

  signIn(email: string, password: string): Promise<void> {
    return this.http
      .post<AuthResponse>(`${this.baseUrl}/login`, { email, password })
      .pipe(
        tap((res) => {
        
          this.tokenService.setToken(res.token);
          this.userSubject.next(res.user);
        }),
        map(() => undefined),
      )
      .toPromise()
      .then(() => undefined);
  }

  signUpWithStudent(
    email: string,
    password: string,
    studentData: Partial<BackendStudent>,
  ): Promise<void> {
    return this.http
      .post<AuthResponse>(`${this.baseUrl}/signup`, {
        email,
        password,
        ...studentData,
      })
      .pipe(
        tap((res) => {
          this.tokenService.setToken(res.token);
          this.userSubject.next(res.user);
        }),
        map(() => undefined),
      )
      .toPromise()
      .then(() => undefined);
  }

  signUpWithVolunteer(
    email: string,
    password: string,
    volunteerData: Record<string, any>,
  ): Promise<void> {
    return this.http
      .post<AuthResponse>(
        `${this.baseUrl}/signup-volunteer`,
        {
          email,
          password,
          ...volunteerData,
        },
      )
      .pipe(
        tap((res) => {

          this.tokenService.setToken(
            res.token,
          );
  
          this.userSubject.next(
            res.user,
          );
        }),
        map(() => undefined),
      )
      .toPromise()
      .then(() => undefined);
  }

  logout(): Promise<void> {
    this.tokenService.clearToken();
    this.userSubject.next(null);
    return Promise.resolve();
  }

  getCurrentUser(): AuthUser | null {
    return this.userSubject.value;
  }

  getUserInfo(): Observable<any> {
    const user = this.getCurrentUser();
    if (user) {
      return this.studentService.getStudentByAuthId(user.id).pipe(
        catchError(() => of(null)),
      );
    }
    return this.user$.pipe(
      switchMap((u) => {
        if (u) {
          return this.studentService.getStudentByAuthId(u.id).pipe(
            catchError(() => of(null)),
          );
        }
        return of(null);
      }),
    );
  }

  private loadMe(): Observable<AuthUser> {
    return this.http.get<{ user: AuthUser }>(`${this.baseUrl}/me`).pipe(
      tap((res) => {
      
        this.userSubject.next(res.user);
      }),
      map((res) => res.user),
      catchError(() => {
        this.tokenService.clearToken();
        return of(null as unknown as AuthUser);
      }),
    );
  }
}
