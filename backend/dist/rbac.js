export function hasPermission(model, role, action) {
    const perms = model.rbac?.[role] || [];
    if (!perms || perms.length === 0)
        return false;
    return perms.includes('all') || perms.includes(action);
}
export function requirePermission(model, action) {
    return (req, res, next) => {
        const user = req.user;
        const role = user?.role || 'Viewer';
        if (!hasPermission(model, role, action)) {
            return res.status(403).json({ error: 'Forbidden: insufficient permissions' });
        }
        next();
    };
}
export function enforceOwnership(model, allowAdmin = true) {
    return (req, res, next) => {
        if (!model.ownerField)
            return next();
        const user = req.user;
        if (!user)
            return res.status(401).json({ error: 'Unauthorized' });
        if (allowAdmin && user.role === 'Admin')
            return next();
        const record = req.record;
        if (!record)
            return res.status(404).json({ error: 'Record not found' });
        if (record[model.ownerField] == null)
            return res.status(403).json({ error: 'Ownership info missing on record' });
        if (String(record[model.ownerField]) !== String(user.id)) {
            return res.status(403).json({ error: 'Forbidden: not the owner' });
        }
        next();
    };
}
