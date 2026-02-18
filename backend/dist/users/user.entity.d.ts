import { Role } from '../common/enums/role.enum';
import { Booking } from '../bookings/booking.entity';
import { Favorite } from '../favorites/favorite.entity';
export declare class User {
    id: number;
    email: string;
    name: string;
    passwordHash: string;
    role: Role;
    blocked: boolean;
    createdAt: Date;
    updatedAt: Date;
    bookings: Booking[];
    favorites: Favorite[];
}
