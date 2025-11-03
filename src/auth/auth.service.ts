import { Injectable, UnauthorizedException, Inject, forwardRef } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { LoginDto } from '../dto/login.dto';
import { User } from '../entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    @Inject(forwardRef(() => UsersService))
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async validateUser(email: string, password: string): Promise<Omit<User, 'password'> | null> {
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(password, user.password))) {
      const result: Omit<User, 'password'> = {
        id: user.id,
        name: user.name,
        email: user.email,
        permissionName: user.permissionName,
        permission: user.permission,
        createdAt: user.createdAt,
        updatedAt: user.updatedAt,
        articles: user.articles,
      };
      return result;
    }
    return null;
  }

  async login(loginDto: LoginDto): Promise<{ access_token: string; user: { id: string; name: string; email: string; permission: string } }> {
    const validatedUser = await this.validateUser(loginDto.email, loginDto.password);
    if (!validatedUser) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const permissionName = validatedUser.permission.name;

    const payload: { email: string; sub: string; permission: string } = {
      email: validatedUser.email,
      sub: validatedUser.id,
      permission: permissionName,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      access_token: accessToken,
      user: {
        id: validatedUser.id,
        name: validatedUser.name,
        email: validatedUser.email,
        permission: permissionName,
      },
    };
  }
}
