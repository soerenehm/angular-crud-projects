import {HttpInterceptorFn} from '@angular/common/http';

export const authInterceptor: HttpInterceptorFn = (request, next) => {
  const userData = JSON.parse(localStorage.getItem('user') ?? 'null');
  if (!userData) {
    return next(request);
  }
  return next(request.clone({headers: request.headers.set('auth', userData.token)}));
};
