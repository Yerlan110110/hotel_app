import { HotelsService } from './hotels.service';
import { CreateHotelDto } from './dto/create-hotel.dto';
import { UpdateHotelDto } from './dto/update-hotel.dto';
export declare class HotelsController {
    private hotelsService;
    constructor(hotelsService: HotelsService);
    list(city?: string, minPrice?: string, maxPrice?: string): Promise<import("./hotel.entity").Hotel[]>;
    getById(id: number): Promise<import("./hotel.entity").Hotel>;
    create(dto: CreateHotelDto): Promise<import("./hotel.entity").Hotel>;
    adminList(): Promise<import("./hotel.entity").Hotel[]>;
    adminUpdate(id: number, dto: UpdateHotelDto): Promise<import("./hotel.entity").Hotel>;
    adminDelete(id: number): Promise<{
        message: string;
    }>;
}
