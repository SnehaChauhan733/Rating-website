import { Module } from '@nestjs/common';
import { OwnerController } from './owner.controller';
import { StoresModule } from '../stores/stores.module';

@Module({
  imports: [StoresModule],
  controllers: [OwnerController],
})
export class OwnerModule {}

