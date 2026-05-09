# Диагностика проблем с базой данных

## 🔍 Команды для диагностики

### 1. Проверить переменные окружения
```bash
npm run db:check-env
```

### 2. Тестировать подключение к PostgreSQL
```bash
npm run db:test
```

### 3. Тестировать подключение к MongoDB
```bash
# Быстрый тест (только подключение)
npm run db:test-mongo-quick

# Полный тест с операциями
npm run db:test-mongo

# Тест через Mongoose (как в приложении)
npm run db:test-mongoose
```

### 4. Проверить статус миграций
```bash
npm run migration:show
```

### 5. Полный сброс и инициализация
```bash
npm run db:reset-and-seed
```

## 🚨 Частые проблемы

### Проблема: "invalid input syntax for type uuid"
**Причина**: Несоответствие типов данных между entity и миграцией
**Решение**: 
```bash
npm run db:reset-and-seed
```

### Проблема: "relation does not exist"
**Причина**: Таблицы не созданы
**Решение**:
```bash
npm run migration:run
```

### Проблема: "connection refused"
**Причина**: PostgreSQL не запущен или неправильный DATABASE_URL
**Решение**:
1. Проверить, что PostgreSQL запущен
2. Проверить DATABASE_URL в .env
3. Убедиться, что база данных существует

### Проблема: "permission denied"
**Причина**: Неправильные права доступа к базе данных
**Решение**:
1. Создать пользователя и базу данных
2. Выдать права доступа

### Проблема: "Unable to connect to the database" (MongoDB)
**Причина**: MongoDB недоступен или неправильный URI
**Решение**:
1. Проверить, что MongoDB запущен: `docker ps | grep mongo`
2. Проверить URI: `npm run db:check-env`
3. Тестировать подключение: `npm run db:test-mongo-quick`
4. Если в Docker, проверить сеть: `docker network ls`

### Проблема: "Authentication failed" (MongoDB)
**Причина**: Неправильные учетные данные
**Решение**:
1. Проверить username/password в MONGODB_URI
2. Убедиться, что пользователь создан в правильной базе данных
3. Добавить `?authSource=admin` к URI если нужно

## 📋 Правильный .env файл

```bash
# PostgreSQL
DATABASE_URL=postgresql://artworkout:password@localhost:5432/artworkout

# MongoDB
MONGODB_URI=mongodb://localhost:27017/artworkout

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# Frontend
FRONTEND_URL=http://localhost:3000

# Environment
NODE_ENV=development
PORT=3001
```

## 🗄️ Создание базы данных PostgreSQL

```sql
-- Подключиться к PostgreSQL как superuser
psql -U postgres

-- Создать пользователя
CREATE USER artworkout WITH PASSWORD 'password';

-- Создать базу данных
CREATE DATABASE artworkout OWNER artworkout;

-- Выдать права
GRANT ALL PRIVILEGES ON DATABASE artworkout TO artworkout;

-- Выйти
\q
```

## 🔧 Docker альтернатива

Если PostgreSQL не установлен локально:

```bash
# Запустить PostgreSQL в Docker
docker run --name postgres-artworkout \
  -e POSTGRES_USER=artworkout \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=artworkout \
  -p 5432:5432 \
  -d postgres:15

# Проверить подключение
npm run db:test
```

## 📊 Проверка логов

```bash
# Запустить с подробными логами
NODE_ENV=development npm run start:dev

# Или только миграции
npm run migration:run -- --verbose
```
