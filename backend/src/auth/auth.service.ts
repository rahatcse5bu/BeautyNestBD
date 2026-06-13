import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { UsersService } from '../users/users.service';
import { LoginDto, RegisterDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private users: UsersService,
    private jwt: JwtService,
  ) {}

  private sign(user: { _id: any; email: string; role: string }) {
    const payload = { sub: String(user._id), email: user.email, role: user.role };
    return this.jwt.sign(payload);
  }

  async register(dto: RegisterDto) {
    const existing = await this.users.findByEmailWithPassword(dto.email);
    if (existing) throw new ConflictException('Email already registered');
    const user = await this.users.create(dto);
    return { user, token: this.sign(user as any) };
  }

  async login(dto: LoginDto) {
    const user = await this.users.findByEmailWithPassword(dto.email);
    if (!user) throw new UnauthorizedException('Invalid email or password');
    const ok = await this.users.validatePassword(dto.password, user.password);
    if (!ok) throw new UnauthorizedException('Invalid email or password');
    return { user: this.users.sanitize(user), token: this.sign(user as any) };
  }

  async me(userId: string) {
    return this.users.findById(userId);
  }
}
