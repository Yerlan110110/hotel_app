import { CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn, Unique } from 'typeorm';
import { Hotel } from '../hotels/hotel.entity';
import { User } from '../users/user.entity';

@Entity('favorites')
@Unique(['user', 'hotel'])
export class Favorite {
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => User, (u) => u.favorites, { eager: true })
  user: User;

  @ManyToOne(() => Hotel, (h) => h.favorites, { eager: true })
  hotel: Hotel;

  @CreateDateColumn()
  createdAt: Date;
}
