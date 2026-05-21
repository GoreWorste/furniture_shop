import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get()
  findAll() { return this.usersService.findAll(); }

  @Get('clients')
  findClients() { return this.usersService.findClients(); }

  @Get('masters')
  findMasters() { return this.usersService.findMasters(); }

  @Post('masters')
  createMaster(@Body() body: { email: string; phone: string; firstName: string; lastName: string; password: string }) {
    return this.usersService.createMaster(body);
  }

  @Get(':id')
  findOne(@Param('id') id: string) { return this.usersService.findOne(+id); }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: any) {
    return this.usersService.update(+id, updateUserDto);
  }

  @Post(':id/change-password')
  changePassword(@Param('id') id: string, @Body('oldPassword') oldPassword: string, @Body('newPassword') newPassword: string) {
    return this.usersService.changePassword(+id, oldPassword, newPassword);
  }

  @Post(':id/block')
  blockUser(@Param('id') id: string) { return this.usersService.blockUser(+id); }

  @Post(':id/unblock')
  unblockUser(@Param('id') id: string) { return this.usersService.unblockUser(+id); }

  @Delete(':id')
  remove(@Param('id') id: string) { return this.usersService.remove(+id); }
}

