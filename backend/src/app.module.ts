import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { HotelsModule } from './hotels/hotels.module';
import { BookingsModule } from './bookings/bookings.module';
import { FavoritesModule } from './favorites/favorites.module';
import { User } from './users/user.entity';
import { Hotel } from './hotels/hotel.entity';
import { Booking } from './bookings/booking.entity';
import { Favorite } from './favorites/favorite.entity';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    TypeOrmModule.forRoot({
      type: 'postgres',
      host: process.env.DB_HOST,
      port: Number(process.env.DB_PORT || 5432),
      username: process.env.DB_USER,
      password: process.env.DB_PASS,
      database: process.env.DB_NAME,
      entities: [User, Hotel, Booking, Favorite],
      synchronize: true,
    }),
    AuthModule,
    UsersModule,
    HotelsModule,
    BookingsModule,
    FavoritesModule,
  ],
})
export class AppModule {}
