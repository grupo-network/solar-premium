#!/bin/sh
set -e

if [ ! -f .env ]; then
    echo "ERRO: arquivo .env nao encontrado nesta pasta."
    echo "Crie a partir do modelo: cp .env.example .env && nano .env"
    exit 1
fi

echo "==> Carregando variaveis do .env..."
set -a
. ./.env
set +a

if [ -z "$APP_KEY" ]; then
    echo "ERRO: APP_KEY nao esta preenchida no .env."
    exit 1
fi

export SOLAR_IMAGE="solar-premium:$(date +%Y%m%d%H%M%S)"

echo "==> Construindo imagem Docker ${SOLAR_IMAGE}..."
docker build -t "${SOLAR_IMAGE}" -t solar-premium:latest .

echo "==> Publicando stack solar-premium no Docker Swarm (Traefik + HTTPS)..."
docker stack deploy -c docker-stack.yml solar-premium

echo "==> Status do servico:"
docker service ls --filter name=solar-premium
echo ""
echo "Para acompanhar os logs: docker service logs -f solar-premium_app"
