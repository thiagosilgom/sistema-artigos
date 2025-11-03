import { Injectable, NotFoundException, ConflictException, BadRequestException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from '../entities/user.entity';
import { Permission } from '../entities/permission.entity';
import { CreateUserDto } from '../dto/create-user.dto';
import { UpdateUserDto } from '../dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Permission)
    private permissionsRepository: Repository<Permission>,
  ) {}

  async create(createUserDto: CreateUserDto): Promise<Omit<User, 'password'>> {
    const existingUser = await this.usersRepository.findOne({
      where: { email: createUserDto.email },
    });

    if (existingUser) {
      throw new ConflictException('Email já está em uso');
    }

    const permission = await this.permissionsRepository.findOne({
      where: { name: createUserDto.permissionName },
    });
    
    if (!permission) {
      throw new BadRequestException('Permissão inválida');
    }

    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    const user = this.usersRepository.create({
      name: createUserDto.name,
      email: createUserDto.email,
      password: hashedPassword,
      permission,
    });

    const savedUser = await this.usersRepository.save(user);

    const userWithRelations = await this.usersRepository.findOne({
      where: { id: savedUser.id },
      relations: ['permission'],
      select: {
        id: true,
        name: true,
        email: true,
        permissionName: true,
        createdAt: true,
        updatedAt: true,
        permission: {
          name: true,
          description: true,
          canManageUsers: true,
          canReadUsers: true,
          canManageArticles: true,
          canReadArticles: true,
        },
      },
    });

    return userWithRelations as Omit<User, 'password'>;
  }

  async findAll(): Promise<Omit<User, 'password'>[]> {
    return this.usersRepository.find({
      relations: ['permission'],
      select: {
        id: true,
        name: true,
        email: true,
        permissionName: true,
        createdAt: true,
        updatedAt: true,
        permission: {
          name: true,
          description: true,
          canManageUsers: true,
          canReadUsers: true,
          canManageArticles: true,
          canReadArticles: true,
        },
      },
    }) as Promise<Omit<User, 'password'>[]>;
  }

  async findOne(id: string): Promise<Omit<User, 'password'>> {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['permission'],
      select: {
        id: true,
        name: true,
        email: true,
        permissionName: true,
        createdAt: true,
        updatedAt: true,
        permission: {
          name: true,
          description: true,
          canManageUsers: true,
          canReadUsers: true,
          canManageArticles: true,
          canReadArticles: true,
        },
      },
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return user as Omit<User, 'password'>;
  }

  async findOneWithPassword(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({
      where: { id },
      relations: ['permission'],
    });

    if (!user) {
      throw new NotFoundException('Usuário não encontrado');
    }

    return user;
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({
      where: { email },
      relations: ['permission'],
    });
  }

  async update(id: string, updateUserDto: UpdateUserDto): Promise<Omit<User, 'password'>> {
    const user = await this.findOneWithPassword(id);

    if (updateUserDto.email) {
      const existingUser = await this.usersRepository.findOne({
        where: { email: updateUserDto.email },
      });

      if (existingUser && existingUser.id !== id) {
        throw new ConflictException('Email já está em uso');
      }
    }

    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    if (updateUserDto.permissionName !== undefined) {
      const permission = await this.permissionsRepository.findOne({
        where: { name: updateUserDto.permissionName },
      });
      
      if (!permission) {
        throw new BadRequestException('Permissão inválida');
      }

      user.permission = permission;
    }

    Object.assign(user, {
      name: updateUserDto.name,
      email: updateUserDto.email,
      password: updateUserDto.password,
    });

    const savedUser = await this.usersRepository.save(user);

    const userWithRelations = await this.usersRepository.findOne({
      where: { id: savedUser.id },
      relations: ['permission'],
      select: {
        id: true,
        name: true,
        email: true,
        permissionName: true,
        createdAt: true,
        updatedAt: true,
        permission: {
          name: true,
          description: true,
          canManageUsers: true,
          canReadUsers: true,
          canManageArticles: true,
          canReadArticles: true,
        },
      },
    });

    return userWithRelations as Omit<User, 'password'>;
  }

  async remove(id: string): Promise<void> {
    const user = await this.findOneWithPassword(id);
    await this.usersRepository.remove(user);
  }
}
