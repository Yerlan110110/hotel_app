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
exports.FavoritesService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const favorite_entity_1 = require("./favorite.entity");
const user_entity_1 = require("../users/user.entity");
const hotel_entity_1 = require("../hotels/hotel.entity");
let FavoritesService = class FavoritesService {
    constructor(favoritesRepo, usersRepo, hotelsRepo) {
        this.favoritesRepo = favoritesRepo;
        this.usersRepo = usersRepo;
        this.hotelsRepo = hotelsRepo;
    }
    async add(userId, hotelId) {
        const user = await this.usersRepo.findOne({ where: { id: userId } });
        if (!user)
            throw new common_1.NotFoundException();
        const hotel = await this.hotelsRepo.findOne({ where: { id: hotelId, published: true } });
        if (!hotel)
            throw new common_1.NotFoundException('Hotel not found');
        const existing = await this.favoritesRepo.findOne({ where: { user: { id: userId }, hotel: { id: hotelId } } });
        if (existing)
            return existing;
        const fav = this.favoritesRepo.create({ user, hotel });
        return this.favoritesRepo.save(fav);
    }
    async remove(userId, hotelId) {
        const existing = await this.favoritesRepo.findOne({ where: { user: { id: userId }, hotel: { id: hotelId } } });
        if (!existing)
            throw new common_1.NotFoundException();
        await this.favoritesRepo.delete(existing.id);
        return { message: 'Removed from favorites' };
    }
    async list(userId) {
        const favorites = await this.favoritesRepo.find({ where: { user: { id: userId } } });
        return favorites.map((f) => f.hotel);
    }
};
exports.FavoritesService = FavoritesService;
exports.FavoritesService = FavoritesService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(favorite_entity_1.Favorite)),
    __param(1, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __param(2, (0, typeorm_1.InjectRepository)(hotel_entity_1.Hotel)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], FavoritesService);
//# sourceMappingURL=favorites.service.js.map