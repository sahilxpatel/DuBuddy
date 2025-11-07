import { Router, Request, Response, NextFunction } from 'express';
import { ModelDefinition } from './types.js';
import { authMiddleware, optionalAuth } from './auth.js';
import { requirePermission, enforceOwnership } from './rbac.js';
import { deleteRecord, getRecord, insertRecord, listRecords, updateRecord } from './db.js';

export function buildCrudRouter(model: ModelDefinition) {
  const router = Router();

  // List and read can be public to auth but permissions still enforced
  router.get('/', optionalAuth, requirePermission(model, 'read'), async (req, res) => {
    const items = await listRecords(model, {
      limit: req.query.limit ? Number(req.query.limit) : undefined,
      offset: req.query.offset ? Number(req.query.offset) : undefined,
    });
    res.json(items);
  });

  router.get('/:id', optionalAuth, requirePermission(model, 'read'), async (req, res) => {
    const item = await getRecord(model, req.params.id);
    if (!item) return res.status(404).json({ error: 'Not found' });
    res.json(item);
  });

  // Create
  router.post('/', authMiddleware, requirePermission(model, 'create'), async (req: Request, res: Response) => {
    const body = sanitizeWrite(model, req.body || {});
    // inject owner if applicable
    if (model.ownerField && (req as any).user?.id != null && body[model.ownerField] == null) {
      body[model.ownerField] = (req as any).user.id;
    }
    try {
      const created = await insertRecord(model, body);
      res.status(201).json(created);
    } catch (e: any) {
      res.status(400).json({ error: e?.message || 'Create failed' });
    }
  });

  // Update
  router.put('/:id', authMiddleware, requirePermission(model, 'update'), attachRecord(model), enforceOwnership(model, true), async (req, res) => {
    const body = sanitizeWrite(model, req.body || {});
    const updated = await updateRecord(model, req.params.id, body);
    res.json(updated);
  });

  // Delete
  router.delete('/:id', authMiddleware, requirePermission(model, 'delete'), attachRecord(model), enforceOwnership(model, true), async (req, res) => {
    const ok = await deleteRecord(model, req.params.id);
    res.json({ success: ok });
  });

  return router;
}

function attachRecord(model: ModelDefinition) {
  return async (req: Request, res: Response, next: NextFunction) => {
    const record = await getRecord(model, req.params.id);
    if (!record) return res.status(404).json({ error: 'Not found' });
    (req as any).record = record;
    next();
  };
}

function sanitizeWrite(model: ModelDefinition, input: any) {
  const out: any = {};
  const allowed = new Set(model.fields.map(f => f.name).concat(['id', 'createdAt', 'updatedAt']));
  for (const [k, v] of Object.entries(input)) {
    if (!allowed.has(k)) continue;
    out[k] = v;
  }
  return out;
}
