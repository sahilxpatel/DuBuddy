import fs from 'fs';
import path from 'path';
import { Low } from 'lowdb';
import { JSONFile } from 'lowdb/node';
import { nanoid } from 'nanoid';
import { DB_PATH } from './config.js';
let db = null;
export async function getDb() {
    if (!db) {
        const dir = path.dirname(DB_PATH);
        if (!fs.existsSync(dir))
            fs.mkdirSync(dir, { recursive: true });
        const adapter = new JSONFile(DB_PATH);
        db = new Low(adapter, {});
        await db.read();
        db.data || (db.data = {});
    }
    return db;
}
export async function ensureTable(model) {
    const db = await getDb();
    const table = model.tableName || defaultTableName(model.name);
    if (!db.data[table])
        db.data[table] = [];
    await db.write();
}
export function defaultTableName(modelName) {
    const s = modelName.trim();
    const lower = s.charAt(0).toLowerCase() + s.slice(1);
    if (lower.endsWith('s'))
        return lower;
    return lower + 's';
}
export async function insertRecord(model, data) {
    const db = await getDb();
    const table = model.tableName || defaultTableName(model.name);
    const now = new Date().toISOString();
    const id = nanoid(12);
    const record = { id, createdAt: now, updatedAt: now, ...data };
    db.data[table].unshift(record);
    await db.write();
    return record;
}
export async function listRecords(model, query) {
    const db = await getDb();
    const table = model.tableName || defaultTableName(model.name);
    const limit = query?.limit ?? 100;
    const offset = query?.offset ?? 0;
    return db.data[table].slice(offset, offset + limit);
}
export async function getRecord(model, id) {
    const db = await getDb();
    const table = model.tableName || defaultTableName(model.name);
    return db.data[table].find((r) => String(r.id) === String(id)) || null;
}
export async function updateRecord(model, id, data) {
    const db = await getDb();
    const table = model.tableName || defaultTableName(model.name);
    const idx = db.data[table].findIndex((r) => String(r.id) === String(id));
    if (idx === -1)
        return null;
    const updated = { ...db.data[table][idx], ...data, updatedAt: new Date().toISOString() };
    db.data[table][idx] = updated;
    await db.write();
    return updated;
}
export async function deleteRecord(model, id) {
    const db = await getDb();
    const table = model.tableName || defaultTableName(model.name);
    const before = db.data[table].length;
    db.data[table] = db.data[table].filter((r) => String(r.id) !== String(id));
    await db.write();
    return db.data[table].length < before;
}
