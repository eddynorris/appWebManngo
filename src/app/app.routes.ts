import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    // La landing vive en la raíz: es la dirección que se envía a los buscadores (ver src/sitemap.xml).
    path: '',
    pathMatch: 'full',
    loadChildren: () => import('./features/landing/landing.routes').then(m => m.LANDING_ROUTES)
  },
  {
    path: 'admin',
    loadChildren: () => import('./features/admin/admin.routes').then(m => m.ADMIN_ROUTES)
    // Agregaremos un AuthGuard aquí más adelante
  },
  {
    // Dirección antigua de la landing: se conserva para los enlaces ya compartidos.
    path: 'landing',
    redirectTo: '',
    pathMatch: 'full'
  },
  {
    path: '**',
    redirectTo: '' // O una página 404
  }
];
