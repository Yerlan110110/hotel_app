import { Booking } from '../bookings/booking.entity';
import { Favorite } from '../favorites/favorite.entity';
export declare class Hotel {
    id: number;
    name: string;
    city: string;
    address: string;
    description: string;
    pricePerNight: number;
    published: boolean;
    createdAt: Date;
    updatedAt: Date;
    bookings: Booking[];
    favorites: Favorite[];
}
