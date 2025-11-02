#!/bin/bash

# Start the WhatsApp bot in the background
cd laurine-wabot
node index.js > /tmp/bot.log 2>&1 &
BOT_PID=$!
echo "Started bot with PID: $BOT_PID"

# Give the bot a moment to initialize
sleep 3

# Start the Next.js dashboard
cd ../dashboard
exec npm run dev -- --port 5000 --hostname 0.0.0.0
