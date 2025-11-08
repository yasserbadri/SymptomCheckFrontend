import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { User, UserRole } from '../models/user.model';
import { UserRegistrationRequest, LoginRequest } from '../models/auth-request.model';

interface AuthResponse {
  user: User;
  accessToken: string;
}

const apiUrl = 'http://localhost:8083/api/auth'; // adapté à ton user-service backend

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$ = this.currentUserSubject.asObservable();
  private readonly TOKEN_KEY = 'auth_token';
  private readonly USER_KEY = 'current_user';

  constructor(private http: HttpClient) {
    this.loadUserFromStorage();
  }

  private loadUserFromStorage(): void {
    const userJson = localStorage.getItem(this.USER_KEY);
    if (userJson) {
      try {
        const user = JSON.parse(userJson);
        this.currentUserSubject.next(user);
      } catch {
        localStorage.removeItem(this.USER_KEY);
        localStorage.removeItem(this.TOKEN_KEY);
      }
    }
  }

  registerUser(userData: UserRegistrationRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${apiUrl}/register`, userData).pipe(
      tap((response) => this.handleAuthentication(response))
    );
  }

  login(loginData: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${apiUrl}/login`, loginData).pipe(
      tap((response) => this.handleAuthentication(response))
    );
  }

  private handleAuthentication(response: AuthResponse): void {
    localStorage.setItem(this.TOKEN_KEY, response.accessToken);
    localStorage.setItem(this.USER_KEY, JSON.stringify(response.user));
    this.currentUserSubject.next(response.user);
  }

  logout(): void {
    localStorage.removeItem(this.TOKEN_KEY);
    localStorage.removeItem(this.USER_KEY);
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  getToken(): string | null {
    return localStorage.getItem(this.TOKEN_KEY);
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  getUserId(): String | null {
    return this.currentUserSubject.value ? this.currentUserSubject.value.id : null;
  }

  isDoctor(): boolean {
    return this.getCurrentUser()?.role === UserRole.Doctor;
  }

  isPatient(): boolean {
    return this.getCurrentUser()?.role === UserRole.Patient;
  }

  isAdmin(): boolean {
    return this.getCurrentUser()?.role === UserRole.Admin;
  }

  updateUserProfile(userData: Partial<User>): Observable<User> {
    return this.http.put<User>(`${apiUrl}/profile`, userData).pipe(
      tap(updatedUser => {
        localStorage.setItem(this.USER_KEY, JSON.stringify(updatedUser));
        this.currentUserSubject.next(updatedUser);
      })
    );
  }
}
