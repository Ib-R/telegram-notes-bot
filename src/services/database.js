import initSqlJs from 'sql.js';
import { readFileSync, writeFileSync, existsSync } from 'fs';
import { dirname } from 'path';
import config from '../config.js';
import logger from '../utils/logger.js';

let db = null;
let dbPath = null;

export async function initDatabase() {
  const SQL = await initSqlJs();
  dbPath = config.get('database.path');
  
  if (existsSync(dbPath)) {
    const fileBuffer = readFileSync(dbPath);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }
  
  createTables();
  saveDatabase();
  logger.info(`Database initialized at ${dbPath}`);
  return db;
}

function createTables() {
  db.run(`
    CREATE TABLE IF NOT EXISTS notes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      chat_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      content TEXT NOT NULL,
      summary TEXT,
      tags TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  db.run(`CREATE INDEX IF NOT EXISTS idx_notes_chat_id ON notes(chat_id)`);
  db.run(`CREATE INDEX IF NOT EXISTS idx_notes_tags ON notes(tags)`);
}

function saveDatabase() {
  if (db && dbPath) {
    const data = db.export();
    const buffer = Buffer.from(data);
    writeFileSync(dbPath, buffer);
  }
}

export function createNote(chatId, title, content, summary, tags) {
  const stmt = db.prepare(`
    INSERT INTO notes (chat_id, title, content, summary, tags, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `);
  stmt.run([chatId, title, content, summary, tags]);
  stmt.free();
  
  const result = db.exec('SELECT last_insert_rowid() as id');
  saveDatabase();
  return result[0]?.values[0]?.[0] || 0;
}

export function getNotesByChatId(chatId) {
  const stmt = db.prepare(`
    SELECT * FROM notes WHERE chat_id = ? ORDER BY created_at DESC
  `);
  stmt.bind([chatId]);
  
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

export function getNoteById(id, chatId) {
  const stmt = db.prepare(`
    SELECT * FROM notes WHERE id = ? AND chat_id = ?
  `);
  stmt.bind([id, chatId]);
  
  let result = null;
  if (stmt.step()) {
    result = stmt.getAsObject();
  }
  stmt.free();
  return result;
}

export function searchNotes(chatId, query) {
  const searchTerm = `%${query}%`;
  const stmt = db.prepare(`
    SELECT * FROM notes 
    WHERE chat_id = ? AND (title LIKE ? OR content LIKE ? OR summary LIKE ? OR tags LIKE ?)
    ORDER BY created_at DESC
  `);
  stmt.bind([chatId, searchTerm, searchTerm, searchTerm, searchTerm]);
  
  const results = [];
  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }
  stmt.free();
  return results;
}

export function deleteNote(id, chatId) {
  const stmt = db.prepare(`
    DELETE FROM notes WHERE id = ? AND chat_id = ?
  `);
  stmt.run([id, chatId]);
  stmt.free();
  
  const changes = db.getRowsModified();
  saveDatabase();
  return changes > 0;
}

export function getAllTags(chatId) {
  const stmt = db.prepare(`
    SELECT tags FROM notes WHERE chat_id = ? AND tags IS NOT NULL
  `);
  stmt.bind([chatId]);
  
  const tagSet = new Set();
  while (stmt.step()) {
    const row = stmt.getAsObject();
    if (row.tags) {
      row.tags.split(',').forEach(tag => tagSet.add(tag.trim()));
    }
  }
  stmt.free();
  return Array.from(tagSet);
}

export function getDatabase() {
  return db;
}

export default {
  initDatabase,
  createNote,
  getNotesByChatId,
  getNoteById,
  searchNotes,
  deleteNote,
  getAllTags,
  getDatabase
};