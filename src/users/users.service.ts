import { Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  private pool: any;

  constructor(private readonly db: DatabaseService) {}

  onModuleInit() {
    this.pool = this.db.getPool();
  }

  // ✅ Create a new user (save hashed password as `password_hash`)
  async createUser(
    username: string,
    password: string,
    first_name: string,
    last_name: string,
    email: string,
    phone: string,
    type_id: number,
  ) {
    const hashedPassword = await bcrypt.hash(password, 10);

    const [result] = await this.pool.query(
      `INSERT INTO users (username, password_hash, first_name, last_name, email, phone, type_id)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [username, hashedPassword, first_name, last_name, email, phone, type_id],
    );

    const insertId = (result as any).insertId;
    const [rows] = await this.pool.query(
      'SELECT user_id, username, first_name, last_name, email, type_id FROM users WHERE user_id = ?',
      [insertId],
    );

    return (rows as any[])[0];
  }

  // ✅ Find user by username
  async findUserByUsername(username: string) {
    const [rows] = await this.pool.query(
      'SELECT * FROM users WHERE username = ?',
      [username],
    );
    if ((rows as any[]).length === 0) {
      return null;
    }
    return (rows as any[])[0];
  }

  // ✅ Find user by ID
  async findUserById(id: number) {
    const [rows] = await this.pool.query(
      'SELECT * FROM users WHERE user_id = ?',
      [id],
    );
    if ((rows as any[]).length === 0) {
      throw new NotFoundException('User not found');
    }
    return (rows as any[])[0];
  }
}
