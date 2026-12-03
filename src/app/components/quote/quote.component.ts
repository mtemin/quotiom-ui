import {Component, Input, model} from '@angular/core';
import {RouterLink} from "@angular/router";
import {QuoteLikeDto} from '../../core/api';
import {LikeButtonComponent} from '../like-button/like-button.component';

@Component({
  selector: 'app-quote',
  standalone: true,
  imports: [
    RouterLink,
    LikeButtonComponent
  ],
  templateUrl: './quote.component.html',
  styleUrl: './quote.component.scss'
})
export class QuoteComponent {
  @Input({required:true}) id!: number;
  @Input({required:true}) text!: string;
  @Input({required:true}) author?: string;
  @Input() authorId?: number | null;
  readonly likes = model.required<QuoteLikeDto[]>();
}
