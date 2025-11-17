import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from '../users/entities/user.entity';
import { Store } from '../stores/entities/store.entity';
import { Rating } from '../ratings/entities/rating.entity';
import { UsersService } from '../users/users.service';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { StoresService } from '../stores/stores.service';
import { CreateStoreDto } from '../stores/dto/create-store.dto';
import { StoreQueryDto } from '../stores/dto/store-query.dto';
import { UserQueryDto } from './dto/user-query.dto';
import { UserRole } from '../common/constants/user-role.enum';

@Injectable()
export class AdminService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
    @InjectRepository(Store)
    private readonly storesRepository: Repository<Store>,
    @InjectRepository(Rating)
    private readonly ratingsRepository: Repository<Rating>,
    private readonly usersService: UsersService,
    private readonly storesService: StoresService,
  ) {}

  async getDashboardMetrics() {
    const [totalUsers, totalStores, totalRatings] = await Promise.all([
      this.usersRepository.count(),
      this.storesRepository.count(),
      this.ratingsRepository.count(),
    ]);
    return { totalUsers, totalStores, totalRatings };
  }

  async createUser(dto: CreateUserDto) {
    return this.usersService.createUser(dto, dto.role);
  }

  async listUsers(query: UserQueryDto) {
    return this.usersService.listUsers(query);
  }

  async getUserDetail(id: string) {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role === UserRole.STORE_OWNER) {
      const stores = await this.storesRepository.find({ where: { ownerId: id } });
      const storeIds = stores.map((s) => s.id);

      let ratingSummary = null;
      if (storeIds.length > 0) {
        const aggregate = await this.ratingsRepository
          .createQueryBuilder('rating')
          .select('AVG(rating.score)', 'avg')
          .addSelect('COUNT(rating.id)', 'count')
          .where('rating.storeId IN (:...storeIds)', { storeIds })
          .getRawOne<{ avg: string | null; count: string }>();
        ratingSummary = {
          storeCount: storeIds.length,
          averageRating: aggregate?.avg ? Number(aggregate.avg) : null,
          ratingCount: aggregate?.count ? Number(aggregate.count) : 0,
        };
      }

      const { password, ...safeUser } = user;
      return { ...safeUser, ratingSummary };
    }

    const { password, ...safeUser } = user;
    return safeUser;
  }

  async createStore(dto: CreateStoreDto) {
    if (dto.ownerId) {
      const owner = await this.usersRepository.findOne({
        where: { id: dto.ownerId },
      });
      if (!owner) {
        throw new NotFoundException('Owner not found');
      }
      if (owner.role !== UserRole.STORE_OWNER) {
        throw new BadRequestException('Owner must have store_owner role');
      }
    }
    const store = await this.storesService.createStore(dto);
    return store;
  }

  async listStores(query: StoreQueryDto) {
    return this.storesService.listStores(query);
  }

  async getStore(id: string) {
    const summary = await this.storesService.getStoreSummary(id);
    return summary;
  }
}

