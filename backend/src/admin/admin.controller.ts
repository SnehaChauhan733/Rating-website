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
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/constants/user-role.enum';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { CreateStoreDto } from '../stores/dto/create-store.dto';
import { StoreQueryDto } from '../stores/dto/store-query.dto';
import { UserQueryDto } from './dto/user-query.dto';

@Controller('admin')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.ADMIN)
export class AdminController {
  constructor(private readonly adminService: AdminService) {}

  @Get('dashboard')
  getDashboard() {
    return this.adminService.getDashboardMetrics();
  }

  @Post('users')
  createUser(@Body() dto: CreateUserDto) {
    return this.adminService.createUser(dto);
  }

  @Get('users')
  listUsers(@Query() query: UserQueryDto) {
    return this.adminService.listUsers(query);
  }

  @Get('users/:id')
  getUser(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminService.getUserDetail(id);
  }

  @Post('stores')
  createStore(@Body() dto: CreateStoreDto) {
    return this.adminService.createStore(dto);
  }

  @Get('stores')
  listStores(@Query() query: StoreQueryDto) {
    return this.adminService.listStores(query);
  }

  @Get('stores/:id')
  getStore(@Param('id', ParseUUIDPipe) id: string) {
    return this.adminService.getStore(id);
  }
}

