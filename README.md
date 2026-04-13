# Vehicle Manager

![Node.js](https://img.shields.io/badge/Node.js-20.20.2-339933?logo=node.js&logoColor=white)
![NestJS](https://img.shields.io/badge/NestJS-11-E0234E?logo=nestjs&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-7-47A248?logo=mongodb&logoColor=white)
![RabbitMQ](https://img.shields.io/badge/RabbitMQ-3.13-FF6600?logo=rabbitmq&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-yellow)

Sistema de gerenciamento de veículos com arquitetura de microsserviços. O **vehicle-service** expõe uma API REST para CRUD de veículos e publica eventos no RabbitMQ. O **audit-service** consome esses eventos e persiste o histórico de interações no MongoDB.

---

## Sumário

- [Arquitetura](#arquitetura)
- [Tecnologias](#tecnologias)
- [Estrutura do Projeto](#estrutura-do-projeto)
- [Pré-requisitos](#pré-requisitos)
- [Como Rodar](#como-rodar)
- [Variáveis de Ambiente](#variáveis-de-ambiente)
- [Endpoints](#endpoints)
- [Exemplos de Uso](#exemplos-de-uso)
- [Testes](#testes)
- [Eventos RabbitMQ](#eventos-rabbitmq)

---

## Arquitetura

```
┌─────────────┐        REST         ┌──────────────────────┐
│    Client   │ ─────────────────▶  │   vehicle-service    │
└─────────────┘                     │     (porta 3000)     │
                                    │  NestJS + PostgreSQL  │
                                    └──────────┬───────────┘
                                               │
                                    publica eventos
                                    (vehicle.created,
                                     vehicle.updated,
                                     vehicle.viewed,
                                     vehicle.deleted)
                                               │
                                               ▼
                                    ┌──────────────────────┐
                                    │       RabbitMQ       │
                                    │  fila: vehicle_events │
                                    └──────────┬───────────┘
                                               │
                                    consome eventos
                                               │
                                               ▼
                                    ┌──────────────────────┐
                                    │    audit-service     │
                                    │     (porta 3001)     │
                                    │  NestJS + MongoDB    │
                                    └──────────────────────┘
```

Cada operação REST no **vehicle-service** persiste o dado no PostgreSQL via Prisma e publica um evento na fila `vehicle_events` do RabbitMQ. O **audit-service** consome esses eventos de forma assíncrona e salva o histórico completo no MongoDB, permitindo rastrear todas as alterações de um veículo ao longo do tempo.

---

## Tecnologias

| Camada | Tecnologia |
|---|---|
| Runtime | Node.js 20.20.2 |
| Framework | NestJS 11 |
| ORM (vehicle-service) | Prisma 7 + Driver Adapter |
| Banco relacional | PostgreSQL 16 |
| ODM (audit-service) | Mongoose |
| Banco de documentos | MongoDB 7 |
| Mensageria | RabbitMQ 3.13 |
| Logs | nestjs-pino + pino-http |
| Validação | class-validator + class-transformer |
| Documentação | @nestjs/swagger |
| Testes | Jest (unitários) |
| Infraestrutura | Docker + Docker Compose |

---

## Estrutura do Projeto

```
vehicle-manager/
├── docker-compose.yml              # Infraestrutura: PostgreSQL, MongoDB, RabbitMQ
├── vehicle-service/                # Microsserviço de veículos (porta 3000)
│   ├── src/
│   │   ├── app.module.ts
│   │   ├── main.ts
│   │   ├── common/
│   │   │   └── filters/
│   │   │       └── http-exception.filter.ts
│   │   ├── prisma/
│   │   │   ├── prisma.module.ts
│   │   │   └── prisma.service.ts
│   │   └── modules/vehicles/
│   │       ├── dto/
│   │       │   ├── create-vehicle.dto.ts
│   │       │   └── update-vehicle.dto.ts
│   │       ├── messaging/
│   │       │   ├── vehicle.messaging.module.ts
│   │       │   └── vehicle.messaging.service.ts
│   │       ├── tests/
│   │       │   ├── vehicles.repository.spec.ts
│   │       │   ├── vehicles.service.spec.ts
│   │       │   └── messaging/
│   │       │       └── vehicle.messaging.service.spec.ts
│   │       ├── vehicles.controller.ts
│   │       ├── vehicles.module.ts
│   │       ├── vehicles.repository.ts
│   │       └── vehicles.service.ts
│   ├── prisma/
│   │   └── schema.prisma
│   ├── prisma.config.ts
│   └── .env.example
└── audit-service/                  # Microsserviço de auditoria (porta 3001)
    ├── src/
    │   ├── app.module.ts
    │   ├── main.ts
    │   ├── common/
    │   │   └── filters/
    │   │       └── http-exception.filter.ts
    │   └── modules/audits/
    │       ├── schemas/
    │       │   └── vehicle-audit.schema.ts
    │       ├── tests/
    │       │   ├── audits.consumer.spec.ts
    │       │   ├── audits.controller.spec.ts
    │       │   ├── audits.repository.spec.ts
    │       │   └── audits.service.spec.ts
    │       ├── audits.consumer.ts
    │       ├── audits.controller.ts
    │       ├── audits.module.ts
    │       ├── audits.repository.ts
    │       └── audits.service.ts
    └── .env.example
```

---

## Pré-requisitos

- [Node.js 20.20.2](https://nodejs.org/) — recomendado via [nvm](https://github.com/nvm-sh/nvm)
- [Docker](https://www.docker.com/) e Docker Compose

---

## Como Rodar

### 1. Clone o repositório

```bash
git clone https://github.com/ThiagoPaz1/vehicle-manager.git
cd vehicle-manager
```

### 2. Configure a versão do Node.js

```bash
nvm use
```

> O arquivo `.nvmrc` em cada serviço define a versão `20.20.2`.

### 3. Suba a infraestrutura

```bash
docker compose up -d
```

Isso inicia:
- PostgreSQL na porta `5432`
- MongoDB na porta `27017`
- RabbitMQ nas portas `5672` (AMQP) e `15672` (Management UI — usuário: `rabbit`, senha: `rabbit`)

Aguarde todos os containers ficarem saudáveis antes de prosseguir:

```bash
docker compose ps
```

### 4. Configure as variáveis de ambiente

```bash
# vehicle-service
cp vehicle-service/.env.example vehicle-service/.env

# audit-service
cp audit-service/.env.example audit-service/.env
```

Os valores padrão já funcionam com a infraestrutura Docker — nenhuma alteração é necessária para rodar localmente.

### 5. Instale as dependências e rode as migrations (vehicle-service)

```bash
cd vehicle-service
npm install
npm run prisma:migrate   # cria as tabelas no PostgreSQL
npm run start:dev
```

O **vehicle-service** estará disponível em `http://localhost:3000`.

### 6. Instale as dependências e inicie o audit-service (outro terminal)

```bash
cd audit-service
npm install --legacy-peer-deps
npm run start:dev
```

O **audit-service** estará disponível em `http://localhost:3001`.

---

## Variáveis de Ambiente

### vehicle-service

| Variável | Descrição | Padrão |
|---|---|---|
| `PORT` | Porta HTTP | `3000` |
| `DATABASE_URL` | Connection string PostgreSQL | `postgresql://postgres:postgres@localhost:5432/vehicle_db` |
| `RABBITMQ_URL` | URL do RabbitMQ | `amqp://rabbit:rabbit@localhost:5672` |
| `LOG_LEVEL` | Nível de log (pino) | `info` |

### audit-service

| Variável | Descrição | Padrão |
|---|---|---|
| `PORT` | Porta HTTP | `3001` |
| `MONGODB_URI` | Connection string MongoDB | `mongodb://mongo:mongo@localhost:27017/audit_vehicle_db?authSource=admin` |
| `RABBITMQ_URL` | URL do RabbitMQ | `amqp://rabbit:rabbit@localhost:5672` |
| `LOG_LEVEL` | Nível de log (pino) | `info` |

---

## Endpoints

### vehicle-service — `http://localhost:3000`

| Método | Rota | Descrição | Status |
|---|---|---|---|
| `POST` | `/api/vehicles` | Cadastrar veículo | `201 Created` |
| `GET` | `/api/vehicles` | Listar todos os veículos | `200 OK` |
| `GET` | `/api/vehicles/:id` | Buscar veículo por ID | `200 OK` |
| `PATCH` | `/api/vehicles/:id` | Atualizar veículo | `200 OK` |
| `DELETE` | `/api/vehicles/:id` | Remover veículo | `204 No Content` |

Documentação Swagger interativa: **http://localhost:3000/api/docs**

### audit-service — `http://localhost:3001`

| Método | Rota | Descrição | Status |
|---|---|---|---|
| `GET` | `/api/audits/:vehicleId` | Consultar histórico de eventos de um veículo | `200 OK` |

Documentação Swagger interativa: **http://localhost:3001/api/docs**

---

## Exemplos de Uso

### Cadastrar um veículo

```bash
curl -X POST http://localhost:3000/api/vehicles \
  -H "Content-Type: application/json" \
  -d '{
    "placa": "ABC-1234",
    "chassi": "9BWZZZ377VT004251",
    "renavam": "12345678901",
    "modelo": "Civic",
    "marca": "Honda",
    "ano": 2024
  }'
```

**Resposta:**
```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "placa": "ABC-1234",
  "chassi": "9BWZZZ377VT004251",
  "renavam": "12345678901",
  "modelo": "Civic",
  "marca": "Honda",
  "ano": 2024,
  "createdAt": "2026-04-13T12:00:00.000Z",
  "updatedAt": "2026-04-13T12:00:00.000Z"
}
```

### Listar todos os veículos

```bash
curl http://localhost:3000/api/vehicles
```

### Buscar veículo por ID

```bash
curl http://localhost:3000/api/vehicles/550e8400-e29b-41d4-a716-446655440000
```

### Atualizar veículo

```bash
curl -X PATCH http://localhost:3000/api/vehicles/550e8400-e29b-41d4-a716-446655440000 \
  -H "Content-Type: application/json" \
  -d '{
    "modelo": "Civic Turbo",
    "ano": 2025
  }'
```

### Remover veículo

```bash
curl -X DELETE http://localhost:3000/api/vehicles/550e8400-e29b-41d4-a716-446655440000
```

### Consultar histórico de auditoria

```bash
curl http://localhost:3001/api/audits/550e8400-e29b-41d4-a716-446655440000
```

**Resposta:**
```json
[
  {
    "_id": "...",
    "vehicleId": "550e8400-e29b-41d4-a716-446655440000",
    "event": "vehicle.deleted",
    "data": { "id": "550e8400-e29b-41d4-a716-446655440000", "placa": "ABC-1234" },
    "timestamp": "2026-04-13T12:05:00.000Z",
    "createdAt": "2026-04-13T12:05:00.000Z"
  },
  {
    "_id": "...",
    "vehicleId": "550e8400-e29b-41d4-a716-446655440000",
    "event": "vehicle.updated",
    "data": { "id": "550e8400-e29b-41d4-a716-446655440000", "modelo": "Civic Turbo" },
    "timestamp": "2026-04-13T12:03:00.000Z",
    "createdAt": "2026-04-13T12:03:00.000Z"
  },
  {
    "_id": "...",
    "vehicleId": "550e8400-e29b-41d4-a716-446655440000",
    "event": "vehicle.created",
    "data": { "id": "550e8400-e29b-41d4-a716-446655440000", "placa": "ABC-1234", "marca": "Honda" },
    "timestamp": "2026-04-13T12:00:00.000Z",
    "createdAt": "2026-04-13T12:00:00.000Z"
  }
]
```

> O histórico é retornado em ordem decrescente (evento mais recente primeiro).

### Validações do veículo

| Campo | Regra |
|---|---|
| `placa` | Formato brasileiro `AAA-0000` ou Mercosul `AAA0A00` |
| `chassi` | Exatamente 17 caracteres |
| `renavam` | Apenas números, entre 9 e 11 dígitos |
| `modelo` | String não vazia |
| `marca` | String não vazia |
| `ano` | Inteiro entre 1886 e ano atual + 1 |

---

## Testes

```bash
# vehicle-service — 26 testes
cd vehicle-service && npm test

# audit-service — 12 testes
cd audit-service && npm test
```

Os testes são unitários com mocks e cobrem as camadas:

**vehicle-service:**
- `VehiclesRepository` — operações Prisma (create, findMany, findUnique, update, delete)
- `VehiclesService` — regras de negócio e tratamento de conflitos (P2002)
- `VehicleMessagingService` — publicação de eventos no RabbitMQ

**audit-service:**
- `AuditsRepository` — operações Mongoose (save, find com sort/lean/exec)
- `AuditsService` — orquestração de record e findByVehicleId
- `AuditsController` — endpoint GET /api/audits/:vehicleId
- `AuditsConsumer` — handlers de @EventPattern para os 4 tipos de evento

---

## Eventos RabbitMQ

Cada operação no **vehicle-service** publica um evento na fila `vehicle_events`:

| Evento | Disparado em | Payload |
|---|---|---|
| `vehicle.created` | `POST /api/vehicles` | Dados completos do veículo criado |
| `vehicle.updated` | `PATCH /api/vehicles/:id` | Dados do veículo após atualização |
| `vehicle.viewed` | `GET /api/vehicles/:id` | Dados do veículo consultado |
| `vehicle.deleted` | `DELETE /api/vehicles/:id` | Dados do veículo antes da remoção |

O **audit-service** consome todos esses eventos e persiste o histórico na collection `vehicle_audits` do MongoDB.

Você pode monitorar a fila pela interface de gerenciamento do RabbitMQ em **http://localhost:15672** (usuário: `rabbit`, senha: `rabbit`).
