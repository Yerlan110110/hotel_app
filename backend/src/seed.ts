import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { HotelsService } from './hotels/hotels.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const hotelsService = app.get(HotelsService);

  const existing = await hotelsService.adminList();
  if (existing.length === 0) {
    await hotelsService.create({
      name: 'Krylsan Hotel',
      city: 'Astana',
      address: 'Kabanbay Batyr 12',
      description: 'Современный отель в центре города. Уютные номера и быстрый сервис.',
      pricePerNight: 25000,
      published: true,
    });
    await hotelsService.create({
      name: 'Grand Almaty',
      city: 'Almaty',
      address: 'Abylai Khan 45',
      description: 'Комфортный городской отель рядом с деловым центром.',
      pricePerNight: 30000,
      published: true,
    });
    await hotelsService.create({
      name: 'Shymkent Plaza',
      city: 'Shymkent',
      address: 'Tauke Khan 7',
      description: 'Просторные номера, ресторан и удобная локация.',
      pricePerNight: 20000,
      published: true,
    });
    await hotelsService.create({
      name: 'Aktau Bay',
      city: 'Aktau',
      address: 'Sea View 1',
      description: 'Отель у моря с красивым видом и завтраком.',
      pricePerNight: 28000,
      published: true,
    });
    await hotelsService.create({
      name: 'Karaganda Comfort',
      city: 'Karaganda',
      address: 'Bukhar Zhyrau 15',
      description: 'Уютные номера и удобная парковка.',
      pricePerNight: 18000,
      published: true,
    });
  }

  await app.close();
}

bootstrap();
