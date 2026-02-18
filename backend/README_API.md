# Bookit Backend (NestJS)

## Запуск
1) Создай БД и пользователя в Postgres (или используй свои)
2) Заполни `.env`
3) Установи зависимости и запусти

```bash
cd backend
npm install
npm run start:dev
```

Swagger: http://localhost:3000/api

## Переменные окружения
```
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=bookit_user
DB_PASS=bookit_pass
DB_NAME=bookit_db
JWT_ACCESS_SECRET=supersecretaccess
JWT_REFRESH_SECRET=supersecretrefresh
JWT_ACCESS_EXPIRES=15m
JWT_REFRESH_EXPIRES=7d
```

## Эндпоинты
- POST /auth/register
- POST /auth/login
- POST /auth/logout
- POST /auth/refresh
- PUT /auth/change-password
- GET /user/profile
- PUT /user/profile
- GET /hotels
- GET /hotels/{id}
- POST /hotels (admin)
- GET /hotels/admin/list (admin)
- PUT /hotels/admin/{id} (admin)
- DELETE /hotels/admin/{id} (admin)
- POST /bookings
- GET /bookings
- PUT /bookings/{id}/cancel
- GET /bookings/admin/list (admin)
- PUT /bookings/admin/{id}/status (admin)
- POST /favorites/{hotelId}
- DELETE /favorites/{hotelId}
- GET /user/admin/users (admin)
- PUT /user/admin/users/{id} (admin)
