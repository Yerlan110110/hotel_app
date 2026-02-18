import { IsDateString, IsNotEmpty, Matches } from 'class-validator';

export class CreateBookingDto {
  @IsNotEmpty()
  hotelId: number;

  @IsDateString()
  checkInDate: string;

  @IsDateString()
  checkOutDate: string;

  @Matches(/^([01]\d|2[0-3]):[0-5]\d$/)
  checkInTime: string;
}
