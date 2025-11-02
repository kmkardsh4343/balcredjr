import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { DatabaseService } from '../database/database.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly jwtService: JwtService,
    private readonly databaseService: DatabaseService,
  ) {}

  // ✅ LOGIN METHOD
  async validateUser(username: string, password: string): Promise<any> {
    const [rows]: any = await this.databaseService
      .getPool()
      .query('SELECT * FROM users WHERE username = ?', [username]);

    if (rows.length === 0) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const user = rows[0];

    // ✅ Compare using "password_hash" column
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // ✅ Remove password from returned object
    delete user.password_hash;
    return user;
  }

  // ✅ Generate JWT
  async login(user: any) {
    // Use "user_id" from DB as the token subject
    const payload = {
      sub: user.user_id,
      username: user.username,
      role: user.type_id || 'user', // optional role field from your typex relation
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      access_token: accessToken,
      user: {
        id: user.user_id,
        username: user.username,
        type_id: user.type_id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
      },
    };
  }

  // ✅ REGISTER USER (optional helper)
  async register(data: any) {
    const hashedPassword = await bcrypt.hash(data.password, 10);

    const [result]: any = await this.databaseService
      .getPool()
      .query(
        'INSERT INTO users (username, password_hash, first_name, last_name, email, phone, type_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
        [
          data.username,
          hashedPassword,
          data.first_name,
          data.last_name,
          data.email,
          data.phone,
          data.type_id,
        ],
      );

    return { message: 'User registered successfully', user_id: result.insertId };
  }
}

