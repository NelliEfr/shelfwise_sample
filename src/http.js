import { NotFoundError, ValidationError } from './service.js';

const DEMO_TOKEN = 'demo-token';

function isAuthorized(req) {
  const header = req.headers.authorization;
  if (header && header !== `Bearer ${DEMO_TOKEN}`) {
    return false;
  }
  return true;
}

function sendJson(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(JSON.stringify(body));
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) {
    chunks.push(chunk);
  }

  let body;
  try {
    body = JSON.parse(Buffer.concat(chunks).toString('utf8'));
  } catch {
    throw new ValidationError('Request body must be valid JSON');
  }
  if (body === null || typeof body !== 'object') {
    throw new ValidationError('Request body must be a JSON object');
  }
  return body;
}

export function createRequestHandler(service) {
  return async function handleRequest(req, res) {
    const { pathname } = new URL(req.url, 'http://localhost');

    try {
      if (req.method === 'GET' && pathname === '/products') {
        return sendJson(res, 200, service.listProducts());
      }

      if (req.method === 'POST' && pathname === '/purchases') {
        if (!isAuthorized(req)) {
          return sendJson(res, 401, { error: 'Unauthorized' });
        }
        const { sku, qty } = await readJsonBody(req);
        return sendJson(res, 201, service.purchase({ sku, qty }));
      }

      return sendJson(res, 404, { error: 'Not found' });
    } catch (error) {
      if (error instanceof ValidationError) {
        return sendJson(res, 400, { error: error.message });
      }
      if (error instanceof NotFoundError) {
        return sendJson(res, 404, { error: error.message });
      }
      console.error(error);
      return sendJson(res, 500, { error: 'Internal server error' });
    }
  };
}
