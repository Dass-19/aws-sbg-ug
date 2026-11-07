// CloudFront Function (viewer-request) del comportamiento por defecto (SPA en S3).
// Equivale al rewrite "/(.*)" -> "/index.html" de vercel.json: toda ruta sin
// extension (/, /404, /hackathon/checkin, alias en espanol...) sirve index.html
// y React Router decide. No se asocia a /api/*, asi los 404 de la API se conservan.
function handler(event) {
  var request = event.request;
  var uri = request.uri;
  var lastSlash = uri.lastIndexOf('/');
  var lastDot = uri.lastIndexOf('.');
  if (lastDot === -1 || lastDot < lastSlash) {
    request.uri = '/index.html';
  }
  return request;
}
