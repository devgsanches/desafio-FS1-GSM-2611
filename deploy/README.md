# Deploy (EC2 arm64 + docker-compose)

Um único EC2 Graviton roda Postgres, API, webapp e Caddy (HTTPS automático via Let's Encrypt). Só o Caddy expõe portas (80/443); o webapp fala com a API pela rede interna (`http://api:3333`).

A cada push na `main`, os workflows [`.github/workflows/api.yml`](../.github/workflows/api.yml) e [`.github/workflows/webapp.yml`](../.github/workflows/webapp.yml) rodam conforme a pasta alterada. Eles buildam a imagem arm64, publicam no Docker Hub com a tag do commit (7 caracteres) e `latest`, e fazem o deploy via SSH. O deploy grava a tag em `~/app/.env` (`API_TAG` / `WEB_TAG`), aplica as migrations (no caso da API) e reinicia apenas o serviço alterado.

## 1. Criar a instância

- **AMI**: Ubuntu 24.04 arm64 ou Amazon Linux 2023 arm64
- **Tipo**: `t4g.small` (2 GB). O `t4g.micro` funciona só com swap
- **Security Group**:
  - 80 e 443 (TCP) e 443 (UDP, HTTP/3) abertas para `0.0.0.0/0`
  - 22 aberta para o seu IP. O deploy também entra por SSH a partir dos runners do GitHub, cujos IPs variam; a opção simples é deixar a 22 aberta só com chave (sem senha)
- **Elastic IP** associado à instância
- **DNS**: registros `A` para `APP_DOMAIN` e `API_DOMAIN` apontando para o Elastic IP. O Caddy só consegue emitir o certificado depois que o DNS propagar

## 2. Preparar o servidor

Ubuntu:

```bash
curl -fsSL https://get.docker.com | sudo sh
sudo usermod -aG docker $USER   # saia e entre de novo na sessão SSH

# swap de 2 GB (Next.js + Postgres numa instância pequena)
sudo fallocate -l 2G /swapfile && sudo chmod 600 /swapfile
sudo mkswap /swapfile && sudo swapon /swapfile
echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab

mkdir -p ~/app
```

## 3. Arquivos no servidor

O deploy da API copia `docker-compose.prod.yml` e `Caddyfile` para `~/app` automaticamente. O `.env` é criado uma única vez, à mão:

```bash
scp deploy/docker-compose.prod.yml deploy/Caddyfile ubuntu@<EC2_HOST>:~/app/
scp deploy/.env.example ubuntu@<EC2_HOST>:~/app/.env
ssh ubuntu@<EC2_HOST> 'nano ~/app/.env'   # POSTGRES_PASSWORD, JWT_SECRET, domínios, e-mail
```

## 4. Secrets do GitHub

Em *Settings > Secrets and variables > Actions*:

| Secret | Valor |
| --- | --- |
| `DOCKERHUB_USERNAME` | usuário do Docker Hub |
| `DOCKERHUB_TOKEN` | access token do Docker Hub |
| `EC2_HOST` | Elastic IP ou hostname |
| `EC2_USER` | `ubuntu` (Ubuntu) ou `ec2-user` (Amazon Linux) |
| `EC2_SSH_KEY` | conteúdo da chave privada `.pem` |

## 5. Primeiro deploy

Rode os dois workflows (push na `main` ou *Run workflow*), começando pelo da API. Depois, rode o seed uma única vez:

```bash
cd ~/app
docker compose -f docker-compose.prod.yml run --rm migrate db seed --config prisma7.config.ts
```

## Operação

```bash
cd ~/app
docker compose -f docker-compose.prod.yml ps
docker compose -f docker-compose.prod.yml logs -f api

# rollback: volte a tag no .env e suba de novo
sed -i 's/^API_TAG=.*/API_TAG=<sha-anterior>/' .env
docker compose -f docker-compose.prod.yml up -d --no-deps api

# backup do banco
docker compose -f docker-compose.prod.yml exec postgres \
  sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' > backup.sql
```

Para rollback da API com migration nova, a migration já aplicada continua no banco; garanta que a versão anterior seja compatível com o schema.
