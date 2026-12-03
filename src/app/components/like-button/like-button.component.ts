import { Component, computed, inject, input, model, signal } from '@angular/core';
import { Router } from '@angular/router';
import { ThumbsUp, ThumbsUpFill } from '@primeicons/angular';
import { finalize } from 'rxjs';
import { QuoteLikeDto, QuoteService } from '../../core/api';
import { AuthService } from '../../core/auth';

@Component({
  selector: 'app-like-button',
  standalone: true,
  imports: [ThumbsUp, ThumbsUpFill],
  templateUrl: './like-button.component.html',
  styleUrl: './like-button.component.scss',
})
export class LikeButtonComponent {
  private readonly quoteService = inject(QuoteService);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly quoteId = input.required<number>();
  readonly likes = model.required<QuoteLikeDto[]>();

  protected readonly pending = signal(false);
  protected readonly failed = signal(false);

  protected readonly liked = computed(() => {
    const user = this.auth.currentUser();
    return !!user && this.likes().some((like) => like.userId === user.id);
  });

  protected toggle(): void {
    if (this.pending()) return;

    if (!this.auth.isLoggedIn()) {
      this.goToLogin();
      return;
    }

    this.pending.set(true);
    this.failed.set(false);

    this.quoteService
      .toggleLike(this.quoteId())
      .pipe(finalize(() => this.pending.set(false)))
      .subscribe({
        next: (likes) => this.likes.set(likes),
        error: () => (this.auth.isLoggedIn() ? this.failed.set(true) : this.goToLogin()),
      });
  }

  private goToLogin(): void {
    this.router.navigate(['/login'], { queryParams: { returnUrl: this.router.url } });
  }
}
