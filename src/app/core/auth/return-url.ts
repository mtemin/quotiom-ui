import { ActivatedRoute } from '@angular/router';

// only in-app paths, so ?returnUrl can't send the user to another site
export function safeReturnUrl(route: ActivatedRoute): string {
  const url = route.snapshot.queryParamMap.get('returnUrl');
  return url && url.startsWith('/') && !url.startsWith('//') ? url : '/';
}
