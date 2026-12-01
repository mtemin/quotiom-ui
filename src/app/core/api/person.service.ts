import { Injectable } from '@angular/core';
import { CrudService } from './crud.service';
import { PersonDto } from './api.models';

@Injectable({ providedIn: 'root' })
export class PersonService extends CrudService<PersonDto, Omit<PersonDto, 'id'>> {
  constructor() {
    super('person');
  }
}
