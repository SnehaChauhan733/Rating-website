import {
  Body,
  Controller,
  Get,
  Param,
  ParseUUIDPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { StoresService } from './stores.service';
import { StoreQueryDto } from './dto/store-query.dto';
import { SubmitRatingDto } from '../ratings/dto/submit-rating.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@Controller('stores')
@UseGuards(JwtAuthGuard)
export class StoresController {
  constructor(private readonly storesService: StoresService) {}

  @Get()
  getStores(
    @Query() query: StoreQueryDto,
    @CurrentUser() user: User,
  ) {
    return this.storesService.listStores(query, user?.id);
  }

  @Post(':storeId/ratings')
  submitRating(
    @Param('storeId', ParseUUIDPipe) storeId: string,
    @Body() dto: SubmitRatingDto,
    @CurrentUser() user: User,
  ) {
    return this.storesService.submitRating(storeId, user.id, dto.score);
  }
}
