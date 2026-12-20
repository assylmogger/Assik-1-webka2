'use strict';

const JSON_HEADERS = { 'Content-Type': 'application/json; charset=utf-8' };

class HttpError extends Error {
  constructor(status, message, details) {
    super(message);
    this.status = status;
    this.details = details;
  }
}

function sendJson(res, status, payload, extraHeaders = {}) {
  if (status === 204) {
    res.writeHead(204, extraHeaders);
    res.end();
    return;
  }
  res.writeHead(status, { ...JSON_HEADERS, ...extraHeaders });
  res.end(JSON.stringify(payload));
}

function sendError(res, status, message, details, extraHeaders = {}) {
  const error = { status, message };
  if (details) error.details = details;
  sendJson(res, status, { error }, extraHeaders);
}

function readRawBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (chunk) => chunks.push(chunk));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function parseBody(req) {
  const raw = await readRawBody(req);
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new HttpError(400, 'Invalid JSON');
  }
  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new HttpError(400, 'Request body must be a JSON object');
  }
  return parsed;
}

module.exports = { HttpError, sendJson, sendError, parseBody };
