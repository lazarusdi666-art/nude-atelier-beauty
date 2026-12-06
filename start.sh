#!/usr/bin/env bash
cd "$(dirname "$0")" || exit
echo "✨ Запуск NUDE.ATELIER — сайт-визитка для студии маникюра и бровей..."
echo "Открой в браузере: http://localhost:3035"
python3 -m http.server 3035
