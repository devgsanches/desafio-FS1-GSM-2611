# Deploy (EC2 arm64 + docker-compose)

Um único EC2 Graviton roda Postgres, API, webapp e Caddy (HTTPS automático via Let's Encrypt). Só o Caddy expõe portas (80/443); o webapp fala com a API pela rede interna (`http://api:3333`).

A cada push na `main`, os workflows [`.github/workflows/api.yml`](../.github/workflows/api.yml) e [`.github/workflows/webapp.yml`](../.github/workflows/webapp.yml) rodam conforme a pasta alterada. Eles buildam a imagem arm64, publicam no Docker Hub com a tag do commit (7 caracteres) e `latest`, e fazem o deploy via SSH. O deploy grava a tag em `~/app/.env` (`API_TAG` / `WEB_TAG`), aplica as migrations (no caso da API) e reinicia apenas o serviço alterado.

## A instância

- **AMI**: Ubuntu 24.04 arm64 ou Amazon Linux 2023 arm64
- **Tipo**: `t4g.small` (2 GB). O `t4g.micro` funciona só com swap
- **Security Group**:
  - 80 e 443 (TCP) e 443 (UDP, HTTP/3) abertas para `0.0.0.0/0`
  - 22 aberta para o seu IP. O deploy também entra por SSH a partir dos runners do GitHub, cujos IPs variam; a opção simples é deixar a 22 aberta só com chave (sem senha)
- **Elastic IP** associado à instância
- **DNS**: registros `A` para `APP_DOMAIN` e `API_DOMAIN` apontando para o Elastic IP.
