import { BookingStatus } from '../common/enums/booking-status.enum';
import { Hotel } from '../hotels/hotel.entity';
import { User } from '../users/user.entity';
export declare class Booking {
    id: number;
    user: User;
    hotel: Hotel;
    checkInDate: string;
    checkOutDate: string;
    checkInTime: string;
    status: BookingStatus;
    createdAt: Date;
    updatedAt: Date;
}
