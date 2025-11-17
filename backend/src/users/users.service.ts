import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UserRole } from '../common/constants/user-role.enum';

type SafeUser = Omit<User, 'password'>;

const SORTABLE_COLUMNS = ['name', 'email', 'address', 'role', 'createdAt'];

export interface UserFilters {
  name?: string;
  email?: string;
  address?: string;
  role?: UserRole;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  async createUser(
    createUserDto: CreateUserDto,
    enforcedRole?: UserRole,
  ): Promise<SafeUser> {
    const role = enforcedRole ?? createUserDto.role ?? UserRole.NORMAL;

    const existing = await this.usersRepository.findOne({
      where: { email: createUserDto.email },
    });
    if (existing) {
      throw new ConflictException('Email is already registered');
    }

    const hashedPassword = await this.hashPassword(createUserDto.password);
    const user = this.usersRepository.create({
      ...createUserDto,
      role,
      password: hashedPassword,
    });
    const saved = await this.usersRepository.save(user);
    return this.stripPassword(saved);
  }

  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async findById(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }
    return user;
  }

  async listUsers(filters: UserFilters) {
    const qb = this.usersRepository.createQueryBuilder('user');

    if (filters.name) {
      qb.andWhere('LOWER(user.name) LIKE :name', {
        name: `%${filters.name.toLowerCase()}%`,
      });
    }
    if (filters.email) {
      qb.andWhere('LOWER(user.email) LIKE :email', {
        email: `%${filters.email.toLowerCase()}%`,
      });
    }
    if (filters.address) {
      qb.andWhere('LOWER(user.address) LIKE :address', {
        address: `%${filters.address.toLowerCase()}%`,
      });
    }
    if (filters.role) {
      qb.andWhere('user.role = :role', { role: filters.role });
    }

    const sortColumn = SORTABLE_COLUMNS.includes(filters.sortBy ?? '')
      ? filters.sortBy
      : 'createdAt';
    const sortOrder = filters.sortOrder === 'ASC' ? 'ASC' : 'DESC';

    qb.orderBy(`user.${sortColumn}`, sortOrder);

    const page = Math.max(1, filters.page ?? 1);
    const limit = Math.min(100, filters.limit ?? 20);
    qb.skip((page - 1) * limit).take(limit);

    const [result, total] = await qb.getManyAndCount();
    return {
      data: result.map((u) => this.stripPassword(u)),
      total,
      page,
      limit,
    };
  }

  async updatePassword(
    userId: string,
    currentPassword: string,
    newPassword: string,
  ): Promise<SafeUser> {
    const user = await this.findById(userId);
    const matches = await bcrypt.compare(currentPassword, user.password);
    if (!matches) {
      throw new UnauthorizedException('Current password is invalid');
    }
    user.password = await this.hashPassword(newPassword);
    await this.usersRepository.save(user);
    return this.stripPassword(user);
  }

  async forceResetPassword(userId: string, newPassword: string) {
    const user = await this.findById(userId);
    user.password = await this.hashPassword(newPassword);
    await this.usersRepository.save(user);
    return this.stripPassword(user);
  }

  sanitize(user: User) {
    return this.stripPassword(user);
  }

  private async hashPassword(password: string) {
    const salt = await bcrypt.genSalt(10);
    return bcrypt.hash(password, salt);
  }

  private stripPassword(user: User): SafeUser {
    if (!user) {
      return user;
    }
    const { password, ...safeUser } = user;
    return safeUser;
  }
}

