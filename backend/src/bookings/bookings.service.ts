import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Booking } from './booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { BookingStatus } from '../common/enums/booking-status.enum';
import { Hotel } from '../hotels/hotel.entity';
import { User } from '../users/user.entity';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking) private bookingsRepo: Repository<Booking>,
    @InjectRepository(Hotel) private hotelsRepo: Repository<Hotel>,
    @InjectRepository(User) private usersRepo: Repository<User>,
  ) {}

  async create(userId: number, dto: CreateBookingDto) {
    const user = await this.usersRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException();
    const hotel = await this.hotelsRepo.findOne({ where: { id: dto.hotelId, published: true } });
    if (!hotel) throw new NotFoundException('Hotel not found');
    if (dto.checkOutDate <= dto.checkInDate) throw new BadRequestException('Invalid dates');
    const booking = this.bookingsRepo.create({
      user,
      hotel,
      checkInDate: dto.checkInDate,
      checkOutDate: dto.checkOutDate,
      checkInTime: dto.checkInTime,
      status: BookingStatus.Booked,
    });
    return this.bookingsRepo.save(booking);
  }

  async list(userId: number, status?: BookingStatus) {
    const bookings = await this.bookingsRepo.find({ where: { user: { id: userId } }, order: { createdAt: 'DESC' } });
    if (status) return bookings.filter((b) => b.status === status);
    return bookings;
  }

  async cancel(userId: number, id: number) {
    const booking = await this.bookingsRepo.findOne({ where: { id, user: { id: userId } } });
    if (!booking) throw new NotFoundException();
    if (booking.status === BookingStatus.Canceled) return booking;
    booking.status = BookingStatus.Canceled;
    return this.bookingsRepo.save(booking);
  }

  async adminList(status?: BookingStatus) {
    const bookings = await this.bookingsRepo.find({ order: { createdAt: 'DESC' } });
    if (status) return bookings.filter((b) => b.status === status);
    return bookings;
  }

  async adminUpdateStatus(id: number, status: BookingStatus) {
    const booking = await this.bookingsRepo.findOne({ where: { id } });
    if (!booking) throw new NotFoundException();
    booking.status = status;
    return this.bookingsRepo.save(booking);
  }
}
