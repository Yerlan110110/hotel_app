import { Repository } from 'typeorm';
import { Hotel } from './hotel.entity';
import { CreateHotelDto } from './dto/create-hotel.dto';
import { UpdateHotelDto } from './dto/update-hotel.dto';
export declare class HotelsService {
    private hotelsRepo;
    constructor(hotelsRepo: Repository<Hotel>);
    list(query: {
        city?: string;
        minPrice?: number;
        maxPrice?: number;
    }): Promise<Hotel[]>;
    getById(id: number): Promise<Hotel>;
    create(dto: CreateHotelDto): Promise<Hotel>;
    adminList(): Promise<Hotel[]>;
    adminUpdate(id: number, dto: UpdateHotelDto): Promise<Hotel>;
    adminDelete(id: number): Promise<{
        message: string;
    }>;
}
