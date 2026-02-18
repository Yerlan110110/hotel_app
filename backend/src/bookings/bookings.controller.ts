import { Body, Controller, Get, Param, ParseIntPipe, Post, Put, Query, Req, UseGuards } from '@nestjs/common';
import { BookingsService } from './bookings.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CreateBookingDto } from './dto/create-booking.dto';
import { BookingStatus } from '../common/enums/booking-status.enum';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { Role } from '../common/enums/role.enum';
import { AdminUpdateBookingStatusDto } from './dto/admin-update-booking-status.dto';

@Controller('bookings')
export class BookingsController {
  constructor(private bookingsService: BookingsService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  create(@Req() req: { user: { userId: number } }, @Body() dto: CreateBookingDto) {
    return this.bookingsService.create(req.user.userId, dto);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  list(@Req() req: { user: { userId: number } }, @Query('status') status?: BookingStatus) {
    return this.bookingsService.list(req.user.userId, status);
  }

  @UseGuards(JwtAuthGuard)
  @Put(':id/cancel')
  cancel(@Req() req: { user: { userId: number } }, @Param('id', ParseIntPipe) id: number) {
    return this.bookingsService.cancel(req.user.userId, id);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  @Get('admin/list')
  adminList(@Query('status') status?: BookingStatus) {
    return this.bookingsService.adminList(status);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.Admin)
  @Put('admin/:id/status')
  adminUpdateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: AdminUpdateBookingStatusDto,
  ) {
    return this.bookingsService.adminUpdateStatus(id, dto.status);
  }
}
