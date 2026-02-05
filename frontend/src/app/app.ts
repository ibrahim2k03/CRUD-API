import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders, provideHttpClient } from '@angular/common/http';

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

@Component({
  selector: 'app-root',
  imports: [FormsModule, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.scss'
})
export class App {
  errorMessage = signal('');
  isAuthenticated = signal(false);
  users = signal<User[]>([]);
  private apiUrl = 'http://localhost:3000/api/users';

  constructor(private http: HttpClient) {
    this.loadUsers();
  }

  isLoggedIn(): boolean {
    return this.isAuthenticated();
  }

  loginWithSSO(provider: string): void {
    // Simulate SSO login - in real app, this would redirect to SSO provider
    console.log(`Logging in with ${provider}`);
    
    // Simulate successful authentication
    setTimeout(() => {
      this.isAuthenticated.set(true);
      this.errorMessage.set('');
    }, 1000);
  }

  logout(): void {
    this.isAuthenticated.set(false);
  }

  private getHeaders(): HttpHeaders {
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${this.getToken()}`
    });
  }

  private getToken(): string {
    // In real app, this would get token from secure storage
    return localStorage.getItem('authToken') || '';
  }

  private setToken(token: string): void {
    localStorage.setItem('authToken', token);
  }

  loadUsers(): void {
    this.http.get<User[]>(this.apiUrl, { headers: this.getHeaders() }).subscribe({
      next: (users) => this.users.set(users),
      error: (error) => {
        console.error('Error loading users:', error);
        this.errorMessage.set('Failed to load users');
      }
    });
  }

  addUser(): void {
    const newUser: Partial<User> = {
      name: `New User ${Date.now()}`,
      email: `user${Date.now()}@example.com`,
      role: 'User'
    };

    this.http.post<User>(this.apiUrl, newUser, { headers: this.getHeaders() }).subscribe({
      next: (user) => {
        this.users.set([...this.users(), user]);
      },
      error: (error) => {
        console.error('Error adding user:', error);
        this.errorMessage.set('Failed to add user');
      }
    });
  }

  editUser(user: User): void {
    const newName = prompt('Edit name:', user.name);
    if (newName && newName.trim()) {
      const updatedUser = { ...user, name: newName.trim() };
      
      this.http.put<User>(`${this.apiUrl}/${user.id}`, updatedUser, { headers: this.getHeaders() }).subscribe({
        next: () => {
          const updatedUsers = this.users().map(u => 
            u.id === user.id ? updatedUser : u
          );
          this.users.set(updatedUsers);
        },
        error: (error) => {
          console.error('Error updating user:', error);
          this.errorMessage.set('Failed to update user');
        }
      });
    }
  }

  deleteUser(userId: number): void {
    if (confirm('Are you sure you want to delete this user?')) {
      this.http.delete(`${this.apiUrl}/${userId}`, { headers: this.getHeaders() }).subscribe({
        next: () => {
          const updatedUsers = this.users().filter(u => u.id !== userId);
          this.users.set(updatedUsers);
        },
        error: (error) => {
          console.error('Error deleting user:', error);
          this.errorMessage.set('Failed to delete user');
        }
      });
    }
  }
}
