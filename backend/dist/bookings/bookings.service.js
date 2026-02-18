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
exports.BookingsService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const booking_entity_1 = require("./booking.entity");
const booking_status_enum_1 = require("../common/enums/booking-status.enum");
const hotel_entity_1 = require("../hotels/hotel.entity");
const user_entity_1 = require("../users/user.entity");
let BookingsService = class BookingsService {
    constructor(bookingsRepo, hotelsRepo, usersRepo) {
        this.bookingsRepo = bookingsRepo;
        this.hotelsRepo = hotelsRepo;
        this.usersRepo = usersRepo;
    }
    async create(userId, dto) {
        const user = await this.usersRepo.findOne({ where: { id: userId } });
        if (!user)
            throw new common_1.NotFoundException();
        const hotel = await this.hotelsRepo.findOne({ where: { id: dto.hotelId, published: true } });
        if (!hotel)
            throw new common_1.NotFoundException('Hotel not found');
        if (dto.checkOutDate <= dto.checkInDate)
            throw new common_1.BadRequestException('Invalid dates');
        const booking = this.bookingsRepo.create({
            user,
            hotel,
            checkInDate: dto.checkInDate,
            checkOutDate: dto.checkOutDate,
            checkInTime: dto.checkInTime,
            status: booking_status_enum_1.BookingStatus.Booked,
        });
        return this.bookingsRepo.save(booking);
    }
    async list(userId, status) {
        const bookings = await this.bookingsRepo.find({ where: { user: { id: userId } }, order: { createdAt: 'DESC' } });
        if (status)
            return bookings.filter((b) => b.status === status);
        return bookings;
    }
    async cancel(userId, id) {
        const booking = await this.bookingsRepo.findOne({ where: { id, user: { id: userId } } });
        if (!booking)
            throw new common_1.NotFoundException();
        if (booking.status === booking_status_enum_1.BookingStatus.Canceled)
            return booking;
        booking.status = booking_status_enum_1.BookingStatus.Canceled;
        return this.bookingsRepo.save(booking);
    }
    async adminList(status) {
        const bookings = await this.bookingsRepo.find({ order: { createdAt: 'DESC' } });
        if (status)
            return bookings.filter((b) => b.status === status);
        return bookings;
    }
    async adminUpdateStatus(id, status) {
        const booking = await this.bookingsRepo.findOne({ where: { id } });
        if (!booking)
            throw new common_1.NotFoundException();
        booking.status = status;
        return this.bookingsRepo.save(booking);
    }
};
exports.BookingsService = BookingsService;
exports.BookingsService = BookingsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(booking_entity_1.Booking)),
    __param(1, (0, typeorm_1.InjectRepository)(hotel_entity_1.Hotel)),
    __param(2, (0, typeorm_1.InjectRepository)(user_entity_1.User)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.Repository])
], BookingsService);
//# sourceMappingURL=bookings.service.js.map