import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';

import { environment } from '../../../environments/environment';
import { AuthResponse, DecodedToken, User } from '../../types/auth.types';
import { AuthService } from './auth.service';

type UserRole = DecodedToken['rol'];

function toBase64Url(value: object): string {
  return btoa(JSON.stringify(value))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

function createJwt(payload: Partial<DecodedToken>): string {
  const header = toBase64Url({ alg: 'HS256', typ: 'JWT' });
  const body = toBase64Url(payload);
  return `${header}.${body}.signature`;
}

function createValidToken(rol: UserRole = 'admin', expiresInSeconds = 3600): string {
  const nowSec = Math.floor(Date.now() / 1000);
  return createJwt({
    sub: 'testuser',
    rol,
    almacen_id: 1,
    iat: nowSec - 60,
    exp: nowSec + expiresInSeconds,
  });
}

function createExpiredToken(rol: UserRole = 'admin'): string {
  const nowSec = Math.floor(Date.now() / 1000);
  return createJwt({
    sub: 'testuser',
    rol,
    almacen_id: 1,
    iat: nowSec - 7200,
    exp: nowSec - 60,
  });
}

describe('AuthService', () => {
  let httpTestingController: HttpTestingController;
  let mockRouter: jasmine.SpyObj<Router>;

  const apiUrl = environment.apiUrl;

  const mockAdminUser: User = {
    id: 1,
    username: 'testuser',
    rol: 'admin',
    almacen_id: 1,
    almacen_nombre: 'Principal',
  };

  const mockUsuarioUser: User = {
    id: 2,
    username: 'vendedor',
    rol: 'usuario',
    almacen_id: 2,
    almacen_nombre: 'Sucursal Norte',
  };

  const mockAlmaceneroUser: User = {
    id: 3,
    username: 'bodega',
    rol: 'almacenero',
    almacen_id: 3,
    almacen_nombre: 'Almacén Central',
  };

  function loginAs(service: AuthService, user: User, accessToken: string): void {
    const mockResponse: AuthResponse = {
      access_token: accessToken,
      user,
    };

    let result: boolean | undefined;
    service.login(user.username, 'pass').subscribe((value) => {
      result = value;
    });

    const req = httpTestingController.expectOne(`${apiUrl}/auth`);
    expect(req.request.method).toBe('POST');
    req.flush(mockResponse);
    expect(result).toBe(true);
  }

  beforeEach(() => {
    sessionStorage.clear();

    mockRouter = jasmine.createSpyObj<Router>('Router', ['navigate']);
    mockRouter.navigate.and.returnValue(Promise.resolve(true));

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        { provide: Router, useValue: mockRouter },
      ],
    });

    httpTestingController = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpTestingController.verify();
    sessionStorage.clear();
  });

  it('should be created', () => {
    const service = TestBed.inject(AuthService);
    expect(service).toBeTruthy();
  });

  describe('initial state and session restoration', () => {
    it('isAuthenticated should be false and currentUser null initially if no session is present', () => {
      const service = TestBed.inject(AuthService);

      expect(service.currentUser()).toBeNull();
      expect(service.isAuthenticated()).toBe(false);
    });

    it('should restore currentUser and authenticate when sessionStorage has a valid user and unexpired token', () => {
      const validToken = createValidToken('admin');
      sessionStorage.setItem('authToken', validToken);
      sessionStorage.setItem('authUser', JSON.stringify(mockAdminUser));

      const service = TestBed.inject(AuthService);

      expect(service.currentUser()).toEqual(mockAdminUser);
      expect(service.getToken()).toBe(validToken);
      expect(service.isAuthenticated()).toBe(true);
    });

    it('should not authenticate when sessionStorage has a user but no token', () => {
      sessionStorage.setItem('authUser', JSON.stringify(mockAdminUser));

      const service = TestBed.inject(AuthService);

      expect(service.isAuthenticated()).toBe(false);
    });

    it('should not authenticate when sessionStorage has a valid token but no user', () => {
      sessionStorage.setItem('authToken', createValidToken('admin'));

      const service = TestBed.inject(AuthService);

      expect(service.currentUser()).toBeNull();
      expect(service.isAuthenticated()).toBe(false);
    });

    it('should handle corrupted user JSON in sessionStorage gracefully', () => {
      sessionStorage.setItem('authToken', createValidToken('admin'));
      sessionStorage.setItem('authUser', '{invalid-json');

      const service = TestBed.inject(AuthService);

      expect(service.currentUser()).toBeNull();
      expect(service.isAuthenticated()).toBe(false);
    });

    it('should not authenticate when the stored token is expired', () => {
      sessionStorage.setItem('authToken', createExpiredToken('admin'));
      sessionStorage.setItem('authUser', JSON.stringify(mockAdminUser));

      const service = TestBed.inject(AuthService);

      expect(service.isAuthenticated()).toBe(false);
    });

    it('should not authenticate when the stored token is malformed', () => {
      sessionStorage.setItem('authToken', 'not-a-valid-jwt');
      sessionStorage.setItem('authUser', JSON.stringify(mockAdminUser));

      const service = TestBed.inject(AuthService);

      expect(service.isAuthenticated()).toBe(false);
    });

    it('should not authenticate when the stored token has no exp claim', () => {
      const tokenWithoutExp = createJwt({
        sub: 'testuser',
        rol: 'admin',
        iat: Math.floor(Date.now() / 1000) - 60,
      });
      sessionStorage.setItem('authToken', tokenWithoutExp);
      sessionStorage.setItem('authUser', JSON.stringify(mockAdminUser));

      const service = TestBed.inject(AuthService);

      expect(service.isAuthenticated()).toBe(false);
    });
  });

  describe('login', () => {
    it('should return true, persist token and user, and update signals on successful login', () => {
      const service = TestBed.inject(AuthService);
      const validToken = createValidToken('admin');
      const mockResponse: AuthResponse = {
        access_token: validToken,
        user: mockAdminUser,
      };

      let loginResult: boolean | undefined;
      service.login('testuser', 'pass').subscribe((result) => {
        loginResult = result;
      });

      const req = httpTestingController.expectOne(`${apiUrl}/auth`);
      expect(req.request.method).toBe('POST');
      expect(req.request.body).toEqual({ username: 'testuser', password: 'pass' });
      req.flush(mockResponse);

      expect(loginResult).toBe(true);
      expect(sessionStorage.getItem('authToken')).toBe(validToken);
      expect(sessionStorage.getItem('authUser')).toBe(JSON.stringify(mockAdminUser));
      expect(service.currentUser()).toEqual(mockAdminUser);
      expect(service.isAuthenticated()).toBe(true);
    });

    it('should leave isAuthenticated false when login receives an expired token', () => {
      const service = TestBed.inject(AuthService);
      const expiredToken = createExpiredToken('admin');
      const mockResponse: AuthResponse = {
        access_token: expiredToken,
        user: mockAdminUser,
      };

      service.login('testuser', 'pass').subscribe();

      const req = httpTestingController.expectOne(`${apiUrl}/auth`);
      expect(req.request.method).toBe('POST');
      req.flush(mockResponse);

      expect(service.isAuthenticated()).toBe(false);
    });

    it('should return false and not update state on failed login', () => {
      const service = TestBed.inject(AuthService);

      let loginResult: boolean | undefined;
      service.login('testuser', 'wrongpass').subscribe((result) => {
        loginResult = result;
      });

      const req = httpTestingController.expectOne(`${apiUrl}/auth`);
      expect(req.request.method).toBe('POST');
      req.flush('Invalid credentials', { status: 401, statusText: 'Unauthorized' });

      expect(loginResult).toBe(false);
      expect(sessionStorage.getItem('authToken')).toBeNull();
      expect(sessionStorage.getItem('authUser')).toBeNull();
      expect(service.currentUser()).toBeNull();
      expect(service.isAuthenticated()).toBe(false);
    });
  });

  describe('logout', () => {
    it('should clear sessionStorage, reset signals, and navigate to login', () => {
      const service = TestBed.inject(AuthService);
      loginAs(service, mockAdminUser, createValidToken('admin'));

      expect(service.isAuthenticated()).toBe(true);

      service.logout();

      expect(sessionStorage.getItem('authToken')).toBeNull();
      expect(sessionStorage.getItem('authUser')).toBeNull();
      expect(service.getToken()).toBeNull();
      expect(service.currentUser()).toBeNull();
      expect(service.isAuthenticated()).toBe(false);
      expect(service.isAdmin()).toBe(false);
      expect(mockRouter.navigate).toHaveBeenCalledOnceWith(['/admin/login']);
    });
  });

  describe('getToken', () => {
    it('should return the token from sessionStorage', () => {
      const service = TestBed.inject(AuthService);
      sessionStorage.setItem('authToken', 'my-secret-token');

      expect(service.getToken()).toBe('my-secret-token');
    });

    it('should return null if no token is in sessionStorage', () => {
      const service = TestBed.inject(AuthService);

      expect(service.getToken()).toBeNull();
    });
  });

  describe('roles', () => {
    it('should return false for isAdmin and isUserInRole when no user is logged in', () => {
      const service = TestBed.inject(AuthService);

      expect(service.isAdmin()).toBe(false);
      expect(service.isUserInRole('admin')).toBe(false);
      expect(service.isUserInRole('usuario')).toBe(false);
      expect(service.isUserInRole('almacenero')).toBe(false);
    });

    it('should identify admin role via isAdmin and isUserInRole', () => {
      const service = TestBed.inject(AuthService);
      loginAs(service, mockAdminUser, createValidToken('admin'));

      expect(service.isAdmin()).toBe(true);
      expect(service.isUserInRole('admin')).toBe(true);
      expect(service.isUserInRole('usuario')).toBe(false);
      expect(service.isUserInRole('almacenero')).toBe(false);
    });

    it('should identify usuario role and return false for isAdmin', () => {
      const service = TestBed.inject(AuthService);
      loginAs(service, mockUsuarioUser, createValidToken('usuario'));

      expect(service.isAdmin()).toBe(false);
      expect(service.isUserInRole('usuario')).toBe(true);
      expect(service.isUserInRole('admin')).toBe(false);
      expect(service.isUserInRole('almacenero')).toBe(false);
    });

    it('should identify almacenero role and return false for isAdmin', () => {
      const service = TestBed.inject(AuthService);
      loginAs(service, mockAlmaceneroUser, createValidToken('almacenero'));

      expect(service.isAdmin()).toBe(false);
      expect(service.isUserInRole('almacenero')).toBe(true);
      expect(service.isUserInRole('admin')).toBe(false);
      expect(service.isUserInRole('usuario')).toBe(false);
    });
  });
});
