import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AdminController } from './admin.controller';
import { AdminService } from './admin.service';
import { UsersModule } from '../users/users.module';
import { StoresModule } from '../stores/stores.module';
import { User } from '../users/entities/user.entity';
import { Store } from '../stores/entities/store.entity';
import { Rating } from '../ratings/entities/rating.entity';

@Module({
  imports: [
    UsersModule,
    StoresModule,
    TypeOrmModule.forFeature([User, Store, Rating]),
  ],
  controllers: [AdminController],
  providers: [AdminService],
})
export class AdminModule {}

