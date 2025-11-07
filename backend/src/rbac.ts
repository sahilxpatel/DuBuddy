import { Action, ModelDefinition, Permission, Role } from './types.js';
import { Request, Response, NextFunction } from 'express';

export function hasPermission(model: ModelDefinition, role: Role, action: Action) {
  const perms = model.rbac?.[role] || [];
  if (!perms || perms.length === 0) return false;
  return perms.includes('all' as Permission) || perms.includes(action as Permission);
}

export function requirePermission(model: ModelDefinition, action: Action) {
  return (req: Request, res: Response, next: NextFunction) => {
    const user = (req as any).user as { id?: any; role?: Role } | undefined;
    const role = user?.role || 'Viewer';
    if (!hasPermission(model, role, action)) {
      return res.status(403).json({ error: 'Forbidden: insufficient permissions' });
    }
    next();
  };
}

export function enforceOwnership(model: ModelDefinition, allowAdmin = true) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!model.ownerField) return next();
    const user = (req as any).user as { id?: any; role?: Role } | undefined;
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    if (allowAdmin && user.role === 'Admin') return next();
    const record = (req as any).record as any;
    if (!record) return res.status(404).json({ error: 'Record not found' });
    if (record[model.ownerField] == null) return res.status(403).json({ error: 'Ownership info missing on record' });
    if (String(record[model.ownerField]) !== String(user.id)) {
      return res.status(403).json({ error: 'Forbidden: not the owner' });
    }
    next();
  };
}
