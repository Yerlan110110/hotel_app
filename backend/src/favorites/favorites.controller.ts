import { Controller, Delete, Get, Param, ParseIntPipe, Post, Req, UseGuards } from '@nestjs/common';
import { FavoritesService } from './favorites.service';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';

@Controller('favorites')
export class FavoritesController {
  constructor(private favoritesService: FavoritesService) {}

  @UseGuards(JwtAuthGuard)
  @Post(':hotelId')
  add(@Req() req: { user: { userId: number } }, @Param('hotelId', ParseIntPipe) hotelId: number) {
    return this.favoritesService.add(req.user.userId, hotelId);
  }

  @UseGuards(JwtAuthGuard)
  @Delete(':hotelId')
  remove(@Req() req: { user: { userId: number } }, @Param('hotelId', ParseIntPipe) hotelId: number) {
    return this.favoritesService.remove(req.user.userId, hotelId);
  }

  @UseGuards(JwtAuthGuard)
  @Get()
  list(@Req() req: { user: { userId: number } }) {
    return this.favoritesService.list(req.user.userId);
  }
}
