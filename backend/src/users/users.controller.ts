import { Controller, Get, Post, Body, Param, Delete, Patch, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { RolesGuard } from '../auth/roles.guard';
import { Roles } from '../auth/roles.decorator';
import { UserRole } from './user.entity';

@Controller('users')
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get()
  @Roles(UserRole.SUPERUSER, UserRole.ADMIN)
  findAll(@Request() req) {
    return this.usersService.findAll(req.user.tenantId);
  }

  @Post()
  @Roles(UserRole.SUPERUSER)
  create(@Body() body: { fullName: string; email: string; password: string; role: UserRole; tenantId: string }) {
    return this.usersService.create(body);
  }

  @Patch(':id')
  @Roles(UserRole.SUPERUSER)
  update(@Param('id') id: string, @Body() body: any) {
    return this.usersService.update(id, body);
  }

  @Delete(':id')
  @Roles(UserRole.SUPERUSER)
  remove(@Param('id') id: string) {
    return this.usersService.remove(id);
  }
}