import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Hotel } from './hotel.entity';
import { CreateHotelDto } from './dto/create-hotel.dto';
import { UpdateHotelDto } from './dto/update-hotel.dto';

@Injectable()
export class HotelsService {
  constructor(@InjectRepository(Hotel) private hotelsRepo: Repository<Hotel>) {}

  async list(query: { city?: string; minPrice?: number; maxPrice?: number }) {
    const qb = this.hotelsRepo.createQueryBuilder('hotel').where('hotel.published = :pub', { pub: true });
    if (query.city) qb.andWhere('hotel.city ILIKE :city', { city: `%${query.city}%` });
    if (query.minPrice != null) qb.andWhere('hotel.pricePerNight >= :minPrice', { minPrice: query.minPrice });
    if (query.maxPrice != null) qb.andWhere('hotel.pricePerNight <= :maxPrice', { maxPrice: query.maxPrice });
    return qb.getMany();
  }

  async getById(id: number) {
    const hotel = await this.hotelsRepo.findOne({ where: { id, published: true } });
    if (!hotel) throw new NotFoundException();
    return hotel;
  }

  async create(dto: CreateHotelDto) {
    const hotel = this.hotelsRepo.create(dto);
    return this.hotelsRepo.save(hotel);
  }

  async adminList() {
    return this.hotelsRepo.find({ order: { createdAt: 'DESC' } });
  }

  async adminUpdate(id: number, dto: UpdateHotelDto) {
    const hotel = await this.hotelsRepo.findOne({ where: { id } });
    if (!hotel) throw new NotFoundException();
    Object.assign(hotel, dto);
    return this.hotelsRepo.save(hotel);
  }

  async adminDelete(id: number) {
    const hotel = await this.hotelsRepo.findOne({ where: { id } });
    if (!hotel) throw new NotFoundException();
    await this.hotelsRepo.delete(id);
    return { message: 'Hotel deleted' };
  }
}
