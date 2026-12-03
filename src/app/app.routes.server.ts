import { RenderMode, ServerRoute } from '@angular/ssr';

export const serverRoutes: ServerRoute[] = [
  {
    path: 'quotes',
    renderMode: RenderMode.Client
  },
  {
    path: 'quotes/new',
    renderMode: RenderMode.Client
  },
  {
    path: 'quotes/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'categories',
    renderMode: RenderMode.Client
  },
  {
    path: 'categories/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'people',
    renderMode: RenderMode.Client
  },
  {
    path: 'people/:id',
    renderMode: RenderMode.Client
  },
  {
    path: 'sources/:type',
    renderMode: RenderMode.Client
  },
  {
    path: 'sources/:type/:id',
    renderMode: RenderMode.Client
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
