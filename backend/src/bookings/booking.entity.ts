import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { BookingStatus } from '../common/enums/booking-status.enum';
import { Hotel } from '../hotels/hotel.entity';
import { User } from '../users/user.entity';

@Entity('bookings')
export class Booking {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (u) => u.bookings, { eager: true })
  user: User;

  @ManyToOne(() => Hotel, (h) => h.bookings, { eager: true })
  hotel: Hotel;

  @Column({ type: 'date' })
  checkInDate: string;

  @Column({ type: 'date' })
  checkOutDate: string;

  @Column({ type: 'time' })
  checkInTime: string;

  @Column({ type: 'enum', enum: BookingStatus, default: BookingStatus.Booked })
  status: BookingStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}
