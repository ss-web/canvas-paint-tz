# Миграции и Seed данные

## 🚀 Быстрый старт

### 1. Инициализация базы данных
```bash
cd backend
npm run db:init
```

### 2. Заполнение начальными данными
```bash
npm run seed
```

### 3. Полный сброс базы данных
```bash
npm run db:reset
```

## 📋 Доступные команды

### Миграции
```bash
# Создать новую миграцию
npm run migration:create -- -n MigrationName

# Сгенерировать миграцию на основе изменений в entities
npm run migration:generate -- -n MigrationName

# Запустить миграции
npm run migration:run

# Откатить последнюю миграцию
npm run migration:revert

# Показать статус миграций
npm run migration:show
```

### Seed данные
```bash
# Заполнить базу начальными данными
npm run seed
```

### Инициализация
```bash
# Инициализировать базу данных (миграции + seed)
npm run db:init
```

## 🗄️ Структура базы данных

### Таблицы PostgreSQL
- **users** - Пользователи системы
- **lessons** - Уроки рисования
- **user_progress** - Прогресс пользователей по урокам
- **drawing_sessions** - Сессии рисования

### Коллекции MongoDB
- **strokes** - Мазки рисования (real-time данные)
- **multiplayersessions** - Мультиплеер сессии

## 🔧 Настройка

### Переменные окружения (.env)
```bash
DATABASE_URL=postgresql://artworkout:password@localhost:5432/artworkout
MONGODB_URI=mongodb://localhost:27017/artworkout
```

### Docker
```bash
# Запуск всех сервисов
docker-compose up -d

# Только базы данных
docker-compose up -d postgres mongodb redis
```

## 📊 Начальные данные

При запуске `npm run seed` в базу загружаются:

1. **3 урока рисования**:
   - Smiley Face (beginner)
   - Human Face (intermediate) 
   - Landscape Drawing (advanced)

2. **Пошаговые инструкции** для каждого урока

3. **Настройки сложности** и времени выполнения

## 🚨 Важные замечания

- Всегда делайте backup перед `db:reset`
- В production используйте `migration:run` вместо `synchronize: true`
- Seed данные загружаются только если уроки не существуют
- MongoDB коллекции создаются автоматически при первом обращении


