#!/bin/bash

# --- Colors for output ---
GREEN='\033[0;32m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${BLUE}🚀 Начинаем установку Twitter Bot для Ubuntu...${NC}"

# 1. Update system
echo -e "${BLUE}📦 Обновляем пакеты системы...${NC}"
sudo apt update && sudo apt upgrade -y

# 2. Install Node.js (LTS version)
echo -e "${BLUE}🟢 Устанавливаем Node.js...${NC}"
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs

# 3. Install PM2 (Process Manager)
echo -e "${BLUE}⚙️ Устанавливаем PM2 для управления процессами...${NC}"
sudo npm install -g pm2

# 4. Install Project Dependencies
echo -e "${BLUE}📚 Устанавливаем зависимости бота...${NC}"
npm install

# 5. Check for .env file
if [ ! -f .env ]; then
    echo -e "${GREEN}⚠ Файл .env не найден. Создаем шаблон...${NC}"
    cp .env.example .env 2>/dev/null || echo "HF_TOKEN=\nTWITTER_API_KEY=\nTWITTER_API_SECRET=\nTWITTER_ACCESS_TOKEN=\nTWITTER_ACCESS_SECRET=\nTWITTER_TOPICS=\nPOST_INTERVAL_HOURS=2" > .env
    echo -e "${GREEN}❗ ПОЖАЛУЙСТА, ОТРЕДАКТИРУЙТЕ ФАЙЛ .env И ВСТАВЬТЕ СВОИ КЛЮЧИ!${NC}"
fi

# 6. Start Bot with PM2
echo -e "${BLUE}🚀 Запускаем бота через PM2...${NC}"
pm2 start scripts/ubuntu-service.js --name "twitter-bot"

# 7. Setup Startup
echo -e "${BLUE}🔃 Настраиваем автозапуск при перезагрузке сервера...${NC}"
pm2 save
pm2 startup

echo -e "${GREEN}==================================================${NC}"
echo -e "${GREEN}✅ УСТАНОВКА ЗАВЕРШЕНА!${NC}"
echo -e "Используйте '${BLUE}pm2 logs twitter-bot${NC}' для просмотра логов."
echo -e "Используйте '${BLUE}pm2 status${NC}' для проверки состояния."
echo -e "${GREEN}==================================================${NC}"
