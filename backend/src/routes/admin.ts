import { Router, Request, Response } from 'express';
import { ModelRegistry, Schemas } from '../modelRegistry.js';
import { authMiddleware } from '../auth.js';

export function adminRouter(registry: ModelRegistry) {
  const router = Router();

  // list all models
  router.get('/models', (_req, res) => {
    res.json(registry.list());
  });

  // get single model by name
  router.get('/models/:name', (req, res) => {
    const m = registry.get(req.params.name);
    if (!m) return res.status(404).json({ error: 'Not found' });
    res.json(m);
  });

  // publish model (Admin only recommended; here we just require auth and rely on front-end to control access)
  router.post('/models', authMiddleware, async (req: Request, res: Response) => {
    try {
      const model = Schemas.ModelSchema.parse(req.body);
      registry.persist(model as any);
      await registry.register(model as any);
      res.status(201).json({ success: true, model });
    } catch (e: any) {
      res.status(400).json({ error: e?.message || 'Invalid model' });
    }
  });

  return router;
}
