import { verifyToken } from '../services/tokenService.js';
import { HttpError } from '../utils/httpError.js';

export function requireAuth(request, _response, next) {
  const authorization = request.headers.authorization || '';
  const [scheme, token] = authorization.split(' ');
  const claims = scheme === 'Bearer' ? verifyToken(token) : null;
  if (!claims) return next(new HttpError(401, 'Please sign in to continue.'));
  request.auth = claims;
  next();
}

export function requireAdmin(request, _response, next) {
  if (request.auth?.role !== 'admin') return next(new HttpError(403, 'Administrator access required.'));
  next();
}
