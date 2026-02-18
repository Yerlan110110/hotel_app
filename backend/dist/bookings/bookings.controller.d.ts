import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { BookingStatus } from '../common/enums/booking-status.enum';
import { AdminUpdateBookingStatusDto } from './dto/admin-update-booking-status.dto';
export declare class BookingsController {
    private bookingsService;
    constructor(bookingsService: BookingsService);
    create(req: {
        user: {
            userId: number;
        };
    }, dto: CreateBookingDto): Promise<import("./booking.entity").Booking>;
    list(req: {
        user: {
            userId: number;
        };
    }, status?: BookingStatus): Promise<import("./booking.entity").Booking[]>;
    cancel(req: {
        user: {
            userId: number;
        };
    }, id: number): Promise<import("./booking.entity").Booking>;
    adminList(status?: BookingStatus): Promise<import("./booking.entity").Booking[]>;
    adminUpdateStatus(id: number, dto: AdminUpdateBookingStatusDto): Promise<import("./booking.entity").Booking>;
}
