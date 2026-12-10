# Qualdry

Base inicial de uma plataforma SaaS multi-tenant, preparada para evoluir.

## O que já funciona
- Cadastro com criação de organização/workspace.
- Login com token JWT.
- Senhas armazenadas com hash Argon2.
- Associação usuário-organização com papel (`owner`).
- Dashboard autenticado.
- Consulta de planos e assinatura atual (plano Free inicial).
- PostgreSQL e Redis via Docker Compose.
- Frontend React + TypeScript responsivo.
- Documentação interativa da API em `/docs`.

## Rodar no GitHub Codespaces

1. Crie um repositório vazio no GitHub chamado `qualdry`.
2. Envie os arquivos deste projeto para o repositório (ou faça upload do ZIP e extraia).
3. Abra **Code > Codespaces > Create codespace on main**.
4. No terminal do Codespace, execute:

```bash
cp .env.example .env
```

5. Troque `SECRET_KEY` por uma chave aleatória longa. Para gerar uma:

```bash
python -c "import secrets; print(secrets.token_urlsafe(48))"
```

6. Inicie os serviços:

```bash
docker compose up --build
```

7. Abra as portas encaminhadas:
   - Frontend: `5173`
   - API: `8000`
   - Documentação da API: `8000/docs`

## Estrutura

```text
qualdry/
├── backend/
│   └── app/
│       ├── core/
│       ├── routers/
│       ├── dependencies.py
│       ├── db.py
│       ├── main.py
│       ├── models.py
│       └── schemas.py
├── frontend/
│   └── src/
├── docker-compose.yml
└── .env.example
```

## Próximas etapas antes de produção

Este repositório é uma fundação funcional de desenvolvimento, não um produto pronto para receber clientes ou pagamentos reais. Antes de produção:

- Adicionar migrações Alembic e remover `create_all` do startup.
- Criar testes automatizados e pipeline CI.
- Implementar isolamento multi-tenant em todos os recursos, com verificação de organização em cada consulta.
- Implementar recuperação/verificação de e-mail, rate limiting, MFA opcional e política de sessão.
- Integrar pagamentos com checkout e webhooks verificados no servidor.
- Implementar worker assíncrono, filas Redis/Celery ou equivalente.
- Adicionar logs estruturados, métricas, tracing, backups e alertas.
- Configurar HTTPS, domínios, segredos de produção e política de CORS restrita.
- Definir política de privacidade, termos, retenção e exclusão de dados (LGPD).

## Segurança importante

- Não faça commit do `.env`.
- Não use a chave secreta de desenvolvimento em produção.
- Não coloque segredos no frontend.
- O checkout e a alteração de planos devem ser confirmados pelo backend por webhook do provedor.
- A tela de dashboard atual é inicial; não representa autorização completa para recursos de múltiplas organizações.
