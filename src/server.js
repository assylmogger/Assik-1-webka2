'use strict';

const http = require('http');
const { matchRoute } = require('./router');
const { HttpError, sendError } = require('./utils');

const PORT = process.env.PORT || 3000;

function logRequest(req, res, startedAt) {
  res.on('finish', () => {
    const duration = Date.now() - startedAt;
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.url} ${res.statusCode} - ${duration}ms`);
  });
}

async function handleRequest(req, res) {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const route = matchRoute(req.method, url.pathname);

  if (!route) {
    sendError(res, 404, 'Route not found');
    return;
  }
  if (route.allowed) {
    sendError(res, 405, 'Method not allowed', undefined, { Allow: route.allowed.join(', ') });
    return;
  }
  await route.handler(req, res, { params: route.params, query: url.searchParams });
}

const server = http.createServer(async (req, res) => {
  logRequest(req, res, Date.now());
  try {
    await handleRequest(req, res);
  } catch (err) {
    if (err instanceof HttpError) {
      sendError(res, err.status, err.message, err.details);
      return;
    }
    console.error('Unexpected error:', err);
    if (!res.headersSent) sendError(res, 500, 'Internal Server Error');
  }
});

server.listen(PORT, () => {
  console.log(`Server listening on http://localhost:${PORT}`);
});
