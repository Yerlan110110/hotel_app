import { FavoritesService } from './favorites.service';
export declare class FavoritesController {
    private favoritesService;
    constructor(favoritesService: FavoritesService);
    add(req: {
        user: {
            userId: number;
        };
    }, hotelId: number): Promise<import("./favorite.entity").Favorite>;
    remove(req: {
        user: {
            userId: number;
        };
    }, hotelId: number): Promise<{
        message: string;
    }>;
    list(req: {
        user: {
            userId: number;
        };
    }): Promise<import("../hotels/hotel.entity").Hotel[]>;
}
