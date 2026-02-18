import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Favorite } from './favorite.entity';
import { User } from '../users/user.entity';
import { Hotel } from '../hotels/hotel.entity';

@Injectable()
export class FavoritesService {
  constructor(
    @InjectRepository(Favorite) private favoritesRepo: Repository<Favorite>,
    @InjectRepository(User) private usersRepo: Repository<User>,
    @InjectRepository(Hotel) private hotelsRepo: Repository<Hotel>,
  ) {}

  async add(userId: number, hotelId: number) {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException();
    const hotel = await this.hotelsRepo.findOne({ where: { id: hotelId, published: true } });
    if (!hotel) throw new NotFoundException('Hotel not found');
    const existing = await this.favoritesRepo.findOne({ where: { user: { id: userId }, hotel: { id: hotelId } } });
    if (existing) return existing;
    const fav = this.favoritesRepo.create({ user, hotel });
    return this.favoritesRepo.save(fav);
  }

  async remove(userId: number, hotelId: number) {
    const existing = await this.favoritesRepo.findOne({ where: { user: { id: userId }, hotel: { id: hotelId } } });
    if (!existing) throw new NotFoundException();
    await this.favoritesRepo.delete(existing.id);
    return { message: 'Removed from favorites' };
  }

  async list(userId: number) {
    const favorites = await this.favoritesRepo.find({ where: { user: { id: userId } } });
    return favorites.map((f) => f.hotel);
  }
}
