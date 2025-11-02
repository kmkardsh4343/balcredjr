import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  [x: string]: any;
  private pool: any;

  constructor(private readonly db: DatabaseService) {}

  onModuleInit() {
    this.pool = this.db.getPool();
  }

async createUser(username: string, password: string, role: string) {
  const hashedPassword = await bcrypt.hash(password, 10);

  const [result] = await this.pool.query(
    'INSERT INTO users (username, password, role) VALUES (?, ?, ?)',
    [username, hashedPassword, role],
  );

  const insertId = (result as any).insertId;
  const [rows] = await this.pool.query(
    'SELECT id, username, role FROM users WHERE id = ?',
    [insertId],
  );

  return (rows as any[])[0];
}


  async findUserByUsername(username: string) {
    const [rows] = await this.pool.query('SELECT * FROM users WHERE username = ?', [username]);
    if ((rows as any[]).length === 0) {
      throw new NotFoundException('User not found');
    }
    return (rows as any[])[0];
  }

  async findAll() {
    const [rows] = await this.pool.query('SELECT * FROM users');
    return rows;
  }

  async updateUser(id: number, partial: { username?: string; password?: string; role?: string }) {
    const user = await this.findUserById(id);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (partial.username) {
      updates.push('username = ?');
      values.push(partial.username);
    }
    if (partial.password) {
      updates.push('password = ?');
      values.push(await bcrypt.hash(partial.password, 10));
    }
    if (partial.role) {
      updates.push('role = ?');
      values.push(partial.role);
    }

    values.push(id);

    const query = `UPDATE users SET ${updates.join(', ')} WHERE id = ?`;
    await this.pool.query(query, values);
    return this.findUserById(id);
  }

  async deleteUser(id: number) {
    await this.pool.query('DELETE FROM users WHERE id = ?', [id]);
  }

  async findUserById(id: number) {
    const [rows] = await this.pool.query('SELECT * FROM users WHERE id = ?', [id]);
    if ((rows as any[]).length === 0) {
      throw new NotFoundException('User not found');
    }
    return (rows as any[])[0];
  }

  async setRefreshToken(id: number, refreshToken: string | null) {
    await this.pool.query('UPDATE users SET refresh_token = ? WHERE id = ?', [refreshToken, id]);
  }

  async findByRefreshToken(refreshToken: string) {
    const [rows] = await this.pool.query('SELECT * FROM users WHERE refresh_token = ?', [refreshToken]);
    if ((rows as any[]).length === 0) {
      return null;
    }
    return (rows as any[])[0];
  }
}
