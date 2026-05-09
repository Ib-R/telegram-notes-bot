import { describe, it, expect, beforeEach } from 'vitest';
import initSqlJs from 'sql.js';

describe('Database Service', () => {
  let db;
  
  beforeEach(async () => {
    const SQL = await initSqlJs();
    db = new SQL.Database();
    db.run(`
      CREATE TABLE notes (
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
  });

  it('should create a note', () => {
    db.run(`
      INSERT INTO notes (chat_id, title, content, summary, tags)
      VALUES (?, ?, ?, ?, ?)
    `, [123, 'Test Note', 'Test content', 'Test summary', 'tag1,tag2']);
    
    const result = db.exec('SELECT last_insert_rowid() as id');
    expect(result[0].values[0][0]).toBe(1);
  });

  it('should get notes by chat_id', () => {
    db.run(`INSERT INTO notes (chat_id, title, content) VALUES (123, 'Note 1', 'Content 1')`);
    db.run(`INSERT INTO notes (chat_id, title, content) VALUES (123, 'Note 2', 'Content 2')`);
    
    const stmt = db.prepare('SELECT * FROM notes WHERE chat_id = ?');
    stmt.bind([123]);
    
    let count = 0;
    while (stmt.step()) count++;
    stmt.free();
    
    expect(count).toBe(2);
  });

  it('should search notes', () => {
    db.run(`INSERT INTO notes (chat_id, title, content, tags) VALUES (123, 'Meeting Notes', 'Discussed project', 'work,meeting')`);
    
    const stmt = db.prepare(`
      SELECT * FROM notes WHERE chat_id = ? AND (title LIKE ? OR content LIKE ? OR tags LIKE ?)
    `);
    stmt.bind([123, '%Meeting%', '%Meeting%', '%Meeting%']);
    
    let count = 0;
    while (stmt.step()) count++;
    stmt.free();
    
    expect(count).toBe(1);
  });

  it('should delete notes', () => {
    db.run(`INSERT INTO notes (chat_id, title, content) VALUES (123, 'Test', 'Content')`);
    
    db.run('DELETE FROM notes WHERE id = ? AND chat_id = ?', [1, 123]);
    const changes = db.getRowsModified();
    
    expect(changes).toBe(1);
  });

  it('should extract tags', () => {
    db.run(`INSERT INTO notes (chat_id, title, content, tags) VALUES (123, 'Note', 'Content', 'work,personal,urgent')`);
    
    const stmt = db.prepare('SELECT tags FROM notes WHERE chat_id = ?');
    stmt.bind([123]);
    
    const tagSet = new Set();
    while (stmt.step()) {
      const row = stmt.getAsObject();
      if (row.tags) {
        row.tags.split(',').forEach(tag => tagSet.add(tag.trim()));
      }
    }
    stmt.free();
    
    expect(tagSet.has('work')).toBe(true);
    expect(tagSet.has('personal')).toBe(true);
  });
});