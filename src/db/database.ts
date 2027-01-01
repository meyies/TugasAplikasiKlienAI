import * as SQLite from 'expo-sqlite';
import { Message, Thread } from '../types/chat';

const db = SQLite.openDatabaseSync('ai_client.db');

export function initDatabase(): void {
  db.execSync(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS threads (
      id TEXT PRIMARY KEY NOT NULL,
      title TEXT NOT NULL,
      updatedAt INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS messages (
      id TEXT PRIMARY KEY NOT NULL,
      threadId TEXT NOT NULL,
      role TEXT NOT NULL,
      content TEXT NOT NULL,
      model TEXT NOT NULL,
      createdAt INTEGER NOT NULL,
      FOREIGN KEY (threadId) REFERENCES threads(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_messages_thread_created
      ON messages(threadId, createdAt);
  `);
}

export function createThread(title = 'Obrolan Baru'): Thread {
  const now = Date.now();
  const thread: Thread = {
    id: `thread_${now}_${Math.random().toString(36).slice(2, 7)}`,
    title,
    updatedAt: now,
  };
  db.runSync(
    'INSERT INTO threads (id, title, updatedAt) VALUES (?, ?, ?)',
    [thread.id, thread.title, thread.updatedAt]
  );
  return thread;
}

export function getThreads(): Thread[] {
  return db.getAllSync<Thread>(
    'SELECT id, title, updatedAt FROM threads ORDER BY updatedAt DESC'
  );
}

export function deleteThread(threadId: string): void {
  db.runSync('DELETE FROM threads WHERE id = ?', [threadId]);
}

export function saveMessage(msg: Message): void {
  db.withTransactionSync(() => {
    db.runSync(
      'INSERT OR IGNORE INTO threads (id, title, updatedAt) VALUES (?, ?, ?)',
      [msg.threadId, 'Obrolan Baru', msg.createdAt]
    );

    db.runSync(
      'INSERT INTO messages (id, threadId, role, content, model, createdAt) VALUES (?, ?, ?, ?, ?, ?)',
      [msg.id, msg.threadId, msg.role, msg.content, msg.model, msg.createdAt]
    );

    if (msg.role === 'user') {
      const snippet = msg.content.trim().slice(0, 40) || 'Obrolan Baru';
      db.runSync(
        `UPDATE threads
         SET updatedAt = ?,
             title = CASE WHEN title = 'Obrolan Baru' THEN ? ELSE title END
         WHERE id = ?`,
        [msg.createdAt, snippet, msg.threadId]
      );
    } else {
      db.runSync('UPDATE threads SET updatedAt = ? WHERE id = ?', [
        msg.createdAt,
        msg.threadId,
      ]);
    }
  });
}

export function getMessagesByThread(threadId: string): Message[] {
  return db.getAllSync<Message>(
    'SELECT id, threadId, role, content, model, createdAt FROM messages WHERE threadId = ? ORDER BY createdAt ASC',
    [threadId]
  );
}