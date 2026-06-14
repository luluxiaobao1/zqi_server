import mysql from 'mysql2/promise';
import { dbConfig } from './db-config';

// 全局连接池（单例模式）
let pool: mysql.Pool | null = null;

export function getPool(): mysql.Pool {
  if (!pool) {
    pool = mysql.createPool({
      host: dbConfig.host,
      port: dbConfig.port,
      database: dbConfig.database,
      user: dbConfig.user,
      password: dbConfig.password,
      waitForConnections: true,
      connectionLimit: 10,
      queueLimit: 0,
      connectTimeout: 5000, // 5秒连接超时
    });
  }
  return pool;
}

// 检查数据库是否可用
export async function isDbAvailable(): Promise<boolean> {
  try {
    const p = getPool();
    const conn = await p.getConnection();
    conn.release();
    return true;
  } catch {
    return false;
  }
}

// 执行查询的辅助函数
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function query<T = any>(
  sql: string,
  params?: any[]
): Promise<T[]> {
  const pool = getPool();
  const [rows] = await pool.execute(sql, params);
  return rows as T[];
}

// 执行单条插入并返回插入ID
export async function insert(
  sql: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  params?: any[]
): Promise<{ insertId: number; affectedRows: number }> {
  const pool = getPool();
  const [result] = await pool.execute(sql, params);
  return result as { insertId: number; affectedRows: number };
}

// 执行更新/删除
export async function update(
  sql: string,
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  params?: any[]
): Promise<{ affectedRows: number }> {
  const pool = getPool();
  const [result] = await pool.execute(sql, params);
  return result as { affectedRows: number };
}
