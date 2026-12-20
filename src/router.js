'use strict';

const handlers = require('./handlers');

const routes = [
  { pattern: /^\/$/, methods: { GET: handlers.getInfo } },
  {
    pattern: /^\/api\/contacts\/?$/,
    methods: { GET: handlers.listContacts, POST: handlers.createContact },
  },
  {
    pattern: /^\/api\/contacts\/([^/]+)\/?$/,
    paramNames: ['id'],
    methods: {
      GET: handlers.getContact,
      PUT: handlers.replaceContact,
      PATCH: handlers.patchContact,
      DELETE: handlers.deleteContact,
    },
  },
];

// Returns { handler, params } on a match,
// { allowed: [...] } when the path exists but the method does not,
// or null when the path is unknown.
function matchRoute(method, pathname) {
  for (const route of routes) {
    const match = route.pattern.exec(pathname);
    if (!match) continue;

    const handler = route.methods[method];
    if (!handler) return { allowed: Object.keys(route.methods) };

    const params = {};
    (route.paramNames || []).forEach((name, i) => {
      params[name] = decodeURIComponent(match[i + 1]);
    });
    return { handler, params };
  }
  return null;
}

module.exports = { matchRoute };
