import fs from 'fs';
import path from 'path';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { nanoid } from 'nanoid';
import { DB_PATH } from './config.js';
import { ModelDefinition } from './types.js';

type DbSchema = {
  [table: string]: any[];
};

let db: Low<DbSchema> | null = null;

export async function getDb() {
  if (!db) {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const adapter = new JSONFile<DbSchema>(DB_PATH);
    db = new Low(adapter, {} as DbSchema);
    await db.read();
    db.data ||= {} as DbSchema;
  }
  return db!;
}

export async function ensureTable(model: ModelDefinition) {
  const db = await getDb();
  const table = model.tableName || defaultTableName(model.name);
  if (!db.data![table]) db.data![table] = [];
  await db.write();
}

export function defaultTableName(modelName: string) {
  const s = modelName.trim();
  const lower = s.charAt(0).toLowerCase() + s.slice(1);
  if (lower.endsWith('s')) return lower;
  return lower + 's';
}

export async function insertRecord(model: ModelDefinition, data: any) {
  const db = await getDb();
  const table = model.tableName || defaultTableName(model.name);
  const now = new Date().toISOString();
  const id = nanoid(12);
  const record = { id, createdAt: now, updatedAt: now, ...data };
  db.data![table].unshift(record);
  await db.write();
  return record;
}

export async function listRecords(model: ModelDefinition, query?: { limit?: number; offset?: number }) {
  const db = await getDb();
  const table = model.tableName || defaultTableName(model.name);
  const limit = query?.limit ?? 100;
  const offset = query?.offset ?? 0;
  return db.data![table].slice(offset, offset + limit);
}

export async function getRecord(model: ModelDefinition, id: string | number) {
  const db = await getDb();
  const table = model.tableName || defaultTableName(model.name);
  return db.data![table].find((r: any) => String(r.id) === String(id)) || null;
}

export async function updateRecord(model: ModelDefinition, id: string | number, data: any) {
  const db = await getDb();
  const table = model.tableName || defaultTableName(model.name);
  const idx = db.data![table].findIndex((r: any) => String(r.id) === String(id));
  if (idx === -1) return null;
  const updated = { ...db.data![table][idx], ...data, updatedAt: new Date().toISOString() };
  db.data![table][idx] = updated;
  await db.write();
  return updated;
}

export async function deleteRecord(model: ModelDefinition, id: string | number) {
  const db = await getDb();
  const table = model.tableName || defaultTableName(model.name);
  const before = db.data![table].length;
  db.data![table] = db.data![table].filter((r: any) => String(r.id) !== String(id));
  await db.write();
  return db.data![table].length < before;
}
