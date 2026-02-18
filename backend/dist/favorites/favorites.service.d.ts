import { Repository } from 'typeorm';
import { Favorite } from './favorite.entity';
import { User } from '../users/user.entity';
import { Hotel } from '../hotels/hotel.entity';
export declare class FavoritesService {
    private favoritesRepo;
    private usersRepo;
    private hotelsRepo;
    constructor(favoritesRepo: Repository<Favorite>, usersRepo: Repository<User>, hotelsRepo: Repository<Hotel>);
    add(userId: number, hotelId: number): Promise<Favorite>;
    remove(userId: number, hotelId: number): Promise<{
        message: string;
    }>;
    list(userId: number): Promise<Hotel[]>;
}
