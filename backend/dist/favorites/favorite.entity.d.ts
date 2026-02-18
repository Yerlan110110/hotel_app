import { Hotel } from '../hotels/hotel.entity';
import { User } from '../users/user.entity';
export declare class Favorite {
    id: number;
    user: User;
    hotel: Hotel;
    createdAt: Date;
}
