import { Repository } from 'typeorm';
import { Booking } from './booking.entity';
import { CreateBookingDto } from './dto/create-booking.dto';
import { BookingStatus } from '../common/enums/booking-status.enum';
import { Hotel } from '../hotels/hotel.entity';
import { User } from '../users/user.entity';
export declare class BookingsService {
    private bookingsRepo;
    private hotelsRepo;
    private usersRepo;
    constructor(bookingsRepo: Repository<Booking>, hotelsRepo: Repository<Hotel>, usersRepo: Repository<User>);
    create(userId: number, dto: CreateBookingDto): Promise<Booking>;
    list(userId: number, status?: BookingStatus): Promise<Booking[]>;
    cancel(userId: number, id: number): Promise<Booking>;
    adminList(status?: BookingStatus): Promise<Booking[]>;
    adminUpdateStatus(id: number, status: BookingStatus): Promise<Booking>;
}
