export function notFoundHandler(_request, response) {
  response.status(404).json({ message: 'Route not found.' });
}

export function errorHandler(error, _request, response, _next) {
  const statusCode = Number(error.statusCode) || 500;
  if (statusCode >= 500) console.error(error);
  response.status(statusCode).json({ message: statusCode >= 500 ? 'An unexpected server error occurred.' : error.message });
}
