"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.HotelsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const hotel_entity_1 = require("./hotel.entity");
let HotelsService = class HotelsService {
    constructor(hotelsRepo) {
        this.hotelsRepo = hotelsRepo;
    }
    async list(query) {
        const qb = this.hotelsRepo.createQueryBuilder('hotel').where('hotel.published = :pub', { pub: true });
        if (query.city)
            qb.andWhere('hotel.city ILIKE :city', { city: `%${query.city}%` });
        if (query.minPrice != null)
            qb.andWhere('hotel.pricePerNight >= :minPrice', { minPrice: query.minPrice });
        if (query.maxPrice != null)
            qb.andWhere('hotel.pricePerNight <= :maxPrice', { maxPrice: query.maxPrice });
        return qb.getMany();
    }
    async getById(id) {
        const hotel = await this.hotelsRepo.findOne({ where: { id, published: true } });
        if (!hotel)
            throw new common_1.NotFoundException();
        return hotel;
    }
    async create(dto) {
        const hotel = this.hotelsRepo.create(dto);
        return this.hotelsRepo.save(hotel);
    }
    async adminList() {
        return this.hotelsRepo.find({ order: { createdAt: 'DESC' } });
    }
    async adminUpdate(id, dto) {
        const hotel = await this.hotelsRepo.findOne({ where: { id } });
        if (!hotel)
            throw new common_1.NotFoundException();
        Object.assign(hotel, dto);
        return this.hotelsRepo.save(hotel);
    }
    async adminDelete(id) {
        const hotel = await this.hotelsRepo.findOne({ where: { id } });
        if (!hotel)
            throw new common_1.NotFoundException();
        await this.hotelsRepo.delete(id);
        return { message: 'Hotel deleted' };
    }
};
exports.HotelsService = HotelsService;
exports.HotelsService = HotelsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(hotel_entity_1.Hotel)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], HotelsService);
//# sourceMappingURL=hotels.service.js.map