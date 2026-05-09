# ArtWorkout Backend

NestJS backend для приложения обучения рисованию с мультиплеером.

## Структура проекта

```
src/
├── app.module.ts              # Главный модуль приложения
├── main.ts                    # Точка входа
├── mongodb/                   # MongoDB модули
│   ├── schemas/              # Mongoose схемы
│   ├── stroke.service.ts     # Сервис для работы с мазками
│   └── multiplayer-session.service.ts
├── user/                     # Модуль пользователей
├── lesson/                   # Модуль уроков
├── drawing/                  # Модуль рисования
└── multiplayer/              # WebSocket модуль
```

## API Endpoints

### Users
- `POST /users` - Создать пользователя
- `GET /users/:username` - Получить пользователя по имени
- `GET /users/id/:id` - Получить пользователя по ID
- `PUT /users/:id/score` - Обновить счет
- `PUT /users/:id/complete-lesson` - Завершить урок

### Lessons
- `GET /lessons` - Получить все уроки
- `GET /lessons/:id` - Получить урок по ID
- `POST /lessons` - Создать урок
- `PUT /lessons/:id` - Обновить урок
- `DELETE /lessons/:id` - Удалить урок

### Drawing
- `POST /drawing/stroke` - Обработать мазок
- `GET /drawing/session/:userId/:lessonId` - Получить сессию рисования

## WebSocket Events

### Клиент → Сервер
- `join-room` - Присоединиться к комнате
- `leave-room` - Покинуть комнату
- `stroke` - Отправить мазок

### Сервер → Клиент
- `room-joined` - Успешно присоединились к комнате
- `player-joined` - Игрок присоединился
- `player-left` - Игрок покинул комнату
- `stroke-received` - Получен мазок от другого игрока
- `room-full` - Комната заполнена

## База данных

### PostgreSQL (структурированные данные)
- `users` - Пользователи
- `lessons` - Уроки
- `user_progress` - Прогресс пользователей
- `drawing_sessions` - Сессии рисования

### MongoDB (документы)
- `strokes` - Мазки рисования
- `multiplayersessions` - Мультиплеер сессии

### Redis (кэш)
- Состояние комнат
- Pub/Sub для real-time коммуникации

## Запуск

```bash
# Установка зависимостей
npm install

# Разработка
npm run start:dev

# Продакшн
npm run build
npm run start:prod
```

## Переменные окружения

Создайте `.env` файл на основе `.env.example`:

```bash
DATABASE_URL=postgresql://artworkout:password@localhost:5432/artworkout
MONGODB_URI=mongodb://localhost:27017/artworkout
REDIS_HOST=localhost
REDIS_PORT=6379
FRONTEND_URL=http://localhost:3000
NODE_ENV=development
PORT=3001
```


