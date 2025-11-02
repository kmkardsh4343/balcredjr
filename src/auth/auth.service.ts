import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service'
import { DatabaseService } from '../database/database.service';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class AuthService {
  constructor(private usersService: UsersService, private jwtService: JwtService, private databaseService: DatabaseService) {}

async validateUser(username: string, password: string) {
  const [rows] = await this.databaseService.getPool().query(
    'SELECT * FROM users WHERE username = ?',
    [username],
  );
  if ((rows as any[]).length === 0) return null;

  const user = (rows as any[])[0];
  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) return null;
  return user;
}


  async login(user: { id: number, username: string, role: string}) {
    const payload = { sub: user.id, username: user.username, role: user.role};
    const accessToken = this.jwtService.sign(payload);

    // create refresh token using separate secret so you can revoke access by changing refresh secret 
    const refreshToken = jwt.sign(payload, process.env.JWT_REFRESH_TOKEN_SECRET || 'refresh_secret', {
      expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
    });

    // store refresh token in DB (plain text or hashed)
    // for better security, hash the refresh token before storing. Here we'll store plain for simplicity
    await this.usersService.setRefreshToken(user.id, refreshToken);
    
    return { accessToken, refreshToken };
  }

  async logout(userId: number) {
    await this.usersService.setRefreshToken(userId, null);
    return { ok: true };
  }

  async refreshTokens(refreshToken: string) {
    try {
      const refreshTokenSecret = process.env.JWT_REFRESH_TOKEN_SECRET || 'refresh_secret';
      const verified = jwt.verify(refreshToken, refreshTokenSecret);
      // jwt.verify can return a string or an object (JwtPayload). Ensure we have an object with the expected properties.
      if (!verified || typeof verified === 'string') {
        throw new UnauthorizedException('Invalid refresh token');
      }
      const decoded = verified as jwt.JwtPayload & { sub?: number; username?: string; role?: string };
      if (typeof decoded.sub !== 'number' || typeof decoded.username !== 'string' || typeof decoded.role !== 'string') {
        throw new UnauthorizedException('Invalid refresh token payload');
      }

      // find the user by the stored refresh token
      const found = await this.usersService.findByRefreshToken(refreshToken);
      if (!found || found.id !== decoded.sub) throw new UnauthorizedException('Invalid refresh token');

      const payload = { sub: found.id, username: found.username, role: found.role };
      const accessToken = this.jwtService.sign(payload);
      const newRefresh = jwt.sign(payload, refreshTokenSecret, {
        expiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN || '7d',
      });

      await this.usersService.setRefreshToken(found.id, newRefresh);
      return { accessToken, refreshToken: newRefresh };
    } catch (err) {
      throw new UnauthorizedException('Could not refresh tokens');
    }
  }
}
