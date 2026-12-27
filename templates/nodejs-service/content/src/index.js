import { createServer } from 'node:http';

export const server = createServer((request, response) => {
  const found = ['/', '/healthz'].includes(request.url);
  response.writeHead(found ? 200 : 404, { 'Content-Type': 'text/plain' });
  response.end(found ? 'Hello from ${{ values.name }}!\n' : 'Not found\n');
});

if (import.meta.main) {
  server.listen(process.env.PORT ?? 8080);
  // Sent before the cluster stops this copy. Lets open requests finish first.
  process.on('SIGTERM', () => server.close());
}
