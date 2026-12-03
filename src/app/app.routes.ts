import { Routes } from '@angular/router';
import {HomeComponent} from './pages/home/home.component';
import {CategoriesComponent} from "./pages/categories/categories.component";
import {TopicComponent} from "./pages/categories/topic/topic.component";
import {QuoteListComponent} from "./pages/quote-list/quote-list.component";
import {PageNotFoundComponent} from "./pages/page-not-found/page-not-found.component";
import {QuoteDetailComponent} from "./pages/quote-list/quote-detail/quote-detail.component";
import {LoginComponent} from "./pages/login/login.component";
import {RegisterComponent} from "./pages/register/register.component";
import {AddQuoteComponent} from "./pages/add-quote/add-quote.component";
import {authGuard, guestGuard} from "./core/auth";
import {PeopleListComponent} from "./pages/people/people-list.component";
import {PersonDetailComponent} from "./pages/people/person-detail.component";
import {SourceListComponent} from "./pages/sources/source-list.component";
import {SourceDetailComponent} from "./pages/sources/source-detail.component";

export const routes: Routes = [
  {
    path: '',
    component: HomeComponent,
    title: 'Quotiom | Home Page'
  },
  {
    path: 'categories',
    component: CategoriesComponent,
    title: 'Quote Categories'
  },
  {
    path: 'categories/:id',
    component: TopicComponent,
    title: 'Quotiom | Topics'
  },
  {
    path: 'quotes',
    component: QuoteListComponent,
    title: 'Quotes'
  },
  {
    path: 'quotes/new',
    component: AddQuoteComponent,
    canActivate: [authGuard],
    title: 'Quotiom | Add a quote'
  },
  {
    path: 'quotes/:id',
    component: QuoteDetailComponent,
    title: 'Quotes'
  },
  {
    path: 'people',
    component: PeopleListComponent,
    title: 'Quotiom | People'
  },
  {
    path: 'people/:id',
    component: PersonDetailComponent,
    title: 'Quotiom | People'
  },
  {
    path: 'sources',
    redirectTo: 'categories',
    pathMatch: 'full'
  },
  {
    path: 'sources/:type',
    component: SourceListComponent,
    title: 'Quotiom | Sources'
  },
  {
    path: 'sources/:type/:id',
    component: SourceDetailComponent,
    title: 'Quotiom | Sources'
  },
  {
    path: 'login',
    component: LoginComponent,
    canActivate: [guestGuard],
    title: 'Quotiom | Log in'
  },
  {
    path: 'register',
    component: RegisterComponent,
    canActivate: [guestGuard],
    title: 'Quotiom | Sign up'
  },
  { path: '**',
    component: PageNotFoundComponent,
    title:'Page not found'
  },
];
