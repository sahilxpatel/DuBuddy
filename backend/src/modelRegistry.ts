import fs from 'fs';
import path from 'path';
import { Express, Router } from 'express';
import { MODELS_DIR } from './config.js';
import { ModelDefinition } from './types.js';
import { z } from 'zod';
import { ensureTable, defaultTableName } from './db.js';
import { buildCrudRouter } from './dynamicCrud.js';

const FieldSchema = z.object({
  name: z.string().min(1),
  type: z.enum(['string', 'number', 'boolean', 'date', 'json', 'relation']),
  required: z.boolean().optional(),
  unique: z.boolean().optional(),
  default: z.any().optional(),
  relation: z
    .object({
      model: z.string(),
      field: z.string().optional(),
    })
    .optional(),
});

const ModelSchema = z.object({
  name: z.string().min(1),
  tableName: z.string().optional(),
  fields: z.array(FieldSchema),
  ownerField: z.string().optional(),
  rbac: z.record(z.string(), z.array(z.enum(['create', 'read', 'update', 'delete', 'all']))),
  version: z.number().optional(),
});

export class ModelRegistry {
  private app: Express;
  private routers: Map<string, Router> = new Map();
  private models: Map<string, ModelDefinition> = new Map();

  constructor(app: Express) {
    this.app = app;
  }

  async loadAll() {
    if (!fs.existsSync(MODELS_DIR)) fs.mkdirSync(MODELS_DIR, { recursive: true });
    const files = fs.readdirSync(MODELS_DIR).filter(f => f.endsWith('.json'));
    for (const f of files) {
      const filePath = path.join(MODELS_DIR, f);
      const raw = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      const model = ModelSchema.parse(raw) as ModelDefinition;
      await this.register(model);
    }
  }

  list() {
    return Array.from(this.models.values());
  }

  get(name: string) {
    return this.models.get(name);
  }

  async register(model: ModelDefinition) {
    // store in memory
    this.models.set(model.name, model);

    // ensure table
    await ensureTable(model);

    // create router
    const existing = this.routers.get(model.name);
    if (existing) {
      // no direct unmount; leave existing mounted and mount a new one under same path (safe for dev). In prod, restart.
    }
    const router = buildCrudRouter(model);

    const basePath = '/api/' + (model.tableName || defaultTableName(model.name));
    this.app.use(basePath, router);
    this.routers.set(model.name, router);
  }

  persist(model: ModelDefinition) {
    if (!fs.existsSync(MODELS_DIR)) fs.mkdirSync(MODELS_DIR, { recursive: true });
    const filePath = path.join(MODELS_DIR, `${model.name}.json`);
    fs.writeFileSync(filePath, JSON.stringify(model, null, 2));
  }
}

export const Schemas = { ModelSchema };
