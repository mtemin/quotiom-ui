import { Injectable } from '@angular/core';
import { CrudService } from './crud.service';
import { QuoteSourceDto } from './api.models';

@Injectable({ providedIn: 'root' })
export class QuoteSourceService extends CrudService<QuoteSourceDto, Omit<QuoteSourceDto, 'id'>> {
  constructor() {
    super('quotesource');
  }
}
