import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  FindOptionsOrder,
  ILike,
  In,
  Repository,
  FindOptionsWhere,
} from 'typeorm';
import { Store } from './entities/store.entity';
import { Rating } from '../ratings/entities/rating.entity';
import { CreateStoreDto } from './dto/create-store.dto';
import { UpdateStoreDto } from './dto/update-store.dto';
import { StoreQueryDto } from './dto/store-query.dto';

const SORTABLE_COLUMNS: (keyof Store)[] = ['name', 'email', 'address', 'createdAt'];

export interface StoreListResponse {
  data: Array<
    Store & {
      overallRating: number | null;
      ratingCount: number;
      userRating: number | null;
    }
  >;
  total: number;
  page: number;
  limit: number;
}

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store)
    private readonly storesRepository: Repository<Store>,
    @InjectRepository(Rating)
    private readonly ratingsRepository: Repository<Rating>,
  ) {}

  async createStore(dto: CreateStoreDto) {
    const store = this.storesRepository.create(dto);
    return this.storesRepository.save(store);
  }

  async updateStore(id: string, dto: UpdateStoreDto) {
    await this.ensureStoreExists(id);
    await this.storesRepository.update(id, dto);
    return this.findById(id);
  }

  async findById(id: string) {
    const store = await this.storesRepository.findOne({ where: { id } });
    if (!store) {
      throw new NotFoundException('Store not found');
    }
    return store;
  }

  async listStores(
    query: StoreQueryDto,
    currentUserId?: string,
  ): Promise<StoreListResponse> {
    const where: FindOptionsWhere<Store> = {};
    if (query.name) {
      where.name = ILike(`%${query.name}%`);
    }
    if (query.address) {
      where.address = ILike(`%${query.address}%`);
    }

    const order: FindOptionsOrder<Store> = {};
    const sortBy = SORTABLE_COLUMNS.includes(query.sortBy as keyof Store)
      ? (query.sortBy as keyof Store)
      : 'name';
    order[sortBy] = query.sortOrder ?? 'ASC';

    const page = query.page ?? 1;
    const limit = query.limit ?? 20;

    const [stores, total] = await this.storesRepository.findAndCount({
      where,
      order,
      skip: (page - 1) * limit,
      take: limit,
    });

    const enriched = await this.attachRatings(stores, currentUserId);
    return {
      data: enriched,
      total,
      page,
      limit,
    };
  }

  async submitRating(storeId: string, userId: string, score: number) {
    await this.ensureStoreExists(storeId);
    if (score < 1 || score > 5) {
      throw new BadRequestException('Rating must be between 1 and 5');
    }

    let rating = await this.ratingsRepository.findOne({
      where: { storeId, userId },
    });

    if (rating) {
      rating.score = score;
    } else {
      rating = this.ratingsRepository.create({ storeId, userId, score });
    }

    await this.ratingsRepository.save(rating);
    return this.getStoreSummary(storeId, userId);
  }

  async getStoreSummary(storeId: string, userId?: string) {
    const [aggregates, userRating] = await Promise.all([
      this.ratingsRepository
        .createQueryBuilder('rating')
        .select('AVG(rating.score)', 'avg')
        .addSelect('COUNT(rating.id)', 'count')
        .where('rating.storeId = :storeId', { storeId })
        .getRawOne<{ avg: string | null; count: string }>(),
      userId
        ? this.ratingsRepository.findOne({ where: { storeId, userId } })
        : null,
    ]);

    return {
      store: await this.findById(storeId),
      overallRating: aggregates?.avg ? Number(aggregates.avg) : null,
      ratingCount: aggregates?.count ? Number(aggregates.count) : 0,
      userRating: userRating?.score ?? null,
    };
  }

  async getOwnerDashboard(ownerId: string) {
    const stores = await this.storesRepository.find({ where: { ownerId } });
    if (stores.length === 0) {
      throw new NotFoundException('No stores found for this owner');
    }

    const storeIds = stores.map((store) => store.id);
    const ratings = await this.ratingsRepository.find({
      where: { storeId: In(storeIds) },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });

    const grouped = stores.map((store) => {
      const storeRatings = ratings.filter((r) => r.storeId === store.id);
      const average =
        storeRatings.length > 0
          ? Number(
              (
                storeRatings.reduce((sum, r) => sum + r.score, 0) /
                storeRatings.length
              ).toFixed(2),
            )
          : null;
      return {
        store,
        averageRating: average,
        ratings: storeRatings.map((rating) => ({
          id: rating.id,
          score: rating.score,
          submittedAt: rating.createdAt,
          user: {
            id: rating.user.id,
            name: rating.user.name,
            email: rating.user.email,
          },
        })),
      };
    });

    return grouped;
  }

  private async attachRatings(stores: Store[], currentUserId?: string) {
    if (stores.length === 0) {
      return [];
    }
    const storeIds = stores.map((store) => store.id);

    const aggregates = await this.ratingsRepository
      .createQueryBuilder('rating')
      .select('rating.storeId', 'storeId')
      .addSelect('AVG(rating.score)', 'avg')
      .addSelect('COUNT(rating.id)', 'count')
      .where('rating.storeId IN (:...storeIds)', { storeIds })
      .groupBy('rating.storeId')
      .getRawMany<{ storeId: string; avg: string; count: string }>();

    const aggregateMap = aggregates.reduce<
      Record<string, { avg: number | null; count: number }>
    >(
      (acc, curr) => {
        acc[curr.storeId] = {
          avg: curr.avg ? Number(curr.avg) : null,
          count: Number(curr.count),
        };
        return acc;
      },
      {},
    );

    let userRatingMap: Record<string, number> = {};
    if (currentUserId) {
      const userRatings = await this.ratingsRepository.find({
        where: { userId: currentUserId, storeId: In(storeIds) },
      });
      userRatingMap = userRatings.reduce<Record<string, number>>((acc, rating) => {
        acc[rating.storeId] = rating.score;
        return acc;
      }, {});
    }

    return stores.map((store) => ({
      ...store,
      overallRating: aggregateMap[store.id]?.avg ?? null,
      ratingCount: aggregateMap[store.id]?.count ?? 0,
      userRating: userRatingMap[store.id] ?? null,
    }));
  }

  private async ensureStoreExists(id: string) {
    const exists = await this.storesRepository.exist({ where: { id } });
    if (!exists) {
      throw new NotFoundException('Store not found');
    }
  }
}

