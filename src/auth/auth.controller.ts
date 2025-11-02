import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtService } from '@nestjs/jwt';

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly jwtService: JwtService,
  ) {}

  // ✅ Register new user
  @Post('register')
  async register(@Body() body: any) {
    if (!body.username || !body.password) {
      throw new UnauthorizedException('Username and password required');
    }

    return this.authService.register({
      username: body.username,
      password: body.password,
      first_name: body.first_name || '',
      last_name: body.last_name || '',
      email: body.email || '',
      phone: body.phone || '',
      type_id: body.type_id || 3, // default to customer type
    });
  }

  // ✅ Login existing user
  @Post('login')
  async login(@Body() body: any) {
    if (!body.username || !body.password) {
      throw new UnauthorizedException('Username and password required');
    }

    const user = await this.authService.validateUser(body.username, body.password);
    return this.authService.login(user);
  }

  // ✅ Test route: Verify current user (optional)
  @Get('profile')
  async profile(@Req() req: any) {
    const authHeader = req.headers.authorization;
    if (!authHeader) throw new UnauthorizedException('Missing token');

    const token = authHeader.split(' ')[1];
    const decoded = this.jwtService.verify(token);
    return { user: decoded };
  }
}
