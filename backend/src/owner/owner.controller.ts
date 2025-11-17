import { Controller, Get, UseGuards } from '@nestjs/common';
import { StoresService } from '../stores/stores.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { UserRole } from '../common/constants/user-role.enum';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { User } from '../users/entities/user.entity';

@Controller('owner')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.STORE_OWNER)
export class OwnerController {
  constructor(private readonly storesService: StoresService) {}

  @Get('dashboard')
  getDashboard(@CurrentUser() user: User) {
    return this.storesService.getOwnerDashboard(user.id);
  }
}

