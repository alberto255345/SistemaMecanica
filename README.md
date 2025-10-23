# Sistema de Oficina — Arquitetura de Microserviços (Slim 4 + Doctrine + Swoole)

Este repositório entrega uma base completa para um sistema de oficina mecânica dividido em microserviços PHP 8.2, executados com **Slim 4**, **Doctrine ORM** e **Swoole**. A orquestração é feita por **Docker Compose** e um **API Gateway Nginx** que realiza a autenticação via JWT antes de encaminhar as requisições.

## Visão Geral

- **gateway/** – Nginx configurado como API Gateway com `auth_request` para validar tokens JWT.
- **auth-service/** – Serviço de autenticação: emite e valida JWT (RS256) para os demais serviços.
- **workshop-service/** – Núcleo operacional: clientes, veículos, check-in/checklist e ordens de serviço.
- **inventory-service/** – Controle de estoque, reservas e movimentações.
- **financeiro-service/** – Contas a pagar/receber, fluxo de caixa e integração com ordens de serviço.
- **frontend/** – Dashboard React + Vite (TypeScript) containerizado, consumindo os microserviços via gateway.

Cada microserviço possui banco MySQL dedicado. A comunicação síncrona entre serviços (por enquanto) é feita via HTTP interno (ex.: financeiro consulta ordens de serviço).

## Stack

- PHP 8.2 (CLI) + Composer
- Slim Framework 4 + PSR-7 (`nyholm/psr7`)
- Doctrine ORM + MySQL 8
- Swoole HTTP Server
- Docker Compose + Nginx API Gateway
- JWT (`firebase/php-jwt`) com chaves RSA (auth-service)

## Domínios já implementados

- **Cadastro (Master Data)** – clientes, veículos, marcas, modelos, fornecedores, produtos.
- **Recepção & Check-in** – checklist, avarias e fotos do veículo na chegada.
- **Comercial / Orçamentos** – criação, mudança de status e geração de OS.
- **Operações / OS** – ordens de serviço com itens, totais e anexos.
- **Estoque & Reservas** – produtos, reservas e movimentações.
- **Financeiro – Receitas & Despesas** – contas a receber/pagar e fluxo de caixa.

> O módulo de apontamento de horas permanece fora do escopo por enquanto.

## Subindo o ambiente

1. **Pré-requisitos**: Docker ≥ 20.x e Docker Compose Plugin.
2. **Instalar dependências PHP**: a primeira subida já executa `composer install` dentro dos containers.
3. **Inicie tudo**:

```bash
docker compose up --build
```

O gateway ficará disponível em `http://localhost:9087` e o frontend em `http://localhost:3000`.

## Fluxo de autenticação

1. Solicite um token:

```bash
curl -X POST http://localhost:9087/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"admin","password":"admin123"}'
```

2. Envie o `token` retornado no cabeçalho `Authorization: Bearer <token>` para qualquer rota dos serviços.

O gateway chama `auth-service/_verify` antes de rotear — requisições sem token válido retornam HTTP 401.

### Usuários de exemplo

| usuário    | senha       | perfis        |
|------------|-------------|---------------|
| admin      | admin123    | admin         |
| atendente  | oficina     | atendimento   |
| financeiro | finance     | financeiro    |

> Ajuste a lista em `auth-service/src/Services/AuthService.php` conforme necessário.

## Banco de dados

Cada serviço possui um banco separado (`db_workshop`, `db_inventory`, `db_financeiro`). Para um bootstrap rápido, execute os SQLs abaixo dentro do container de cada MySQL:

```sql
-- db_workshop
CREATE TABLE clients (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  document VARCHAR(20),
  phone VARCHAR(20),
  email VARCHAR(120),
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL
);

CREATE TABLE vehicles (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_id INT NOT NULL,
  plate VARCHAR(10) NOT NULL,
  brand VARCHAR(80) NOT NULL,
  model VARCHAR(80) NOT NULL,
  year INT NOT NULL,
  engine VARCHAR(40),
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  CONSTRAINT FK_vehicle_client FOREIGN KEY (client_id) REFERENCES clients(id)
);

CREATE TABLE service_orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  number VARCHAR(40) NOT NULL UNIQUE,
  client_id INT NOT NULL,
  vehicle_id INT NOT NULL,
  status VARCHAR(30) NOT NULL,
  openedAt DATETIME NOT NULL,
  closedAt DATETIME NULL,
  items JSON NULL,
  total DECIMAL(12,2) NOT NULL DEFAULT 0,
  notes TEXT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  CONSTRAINT FK_order_client FOREIGN KEY (client_id) REFERENCES clients(id),
  CONSTRAINT FK_order_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id)
);

CREATE TABLE checkins (
  id INT AUTO_INCREMENT PRIMARY KEY,
  client_id INT NOT NULL,
  vehicle_id INT NOT NULL,
  service_order_id INT NULL,
  arrivedAt DATETIME NOT NULL,
  checklist JSON NULL,
  notes TEXT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  CONSTRAINT FK_checkin_client FOREIGN KEY (client_id) REFERENCES clients(id),
  CONSTRAINT FK_checkin_vehicle FOREIGN KEY (vehicle_id) REFERENCES vehicles(id),
  CONSTRAINT FK_checkin_order FOREIGN KEY (service_order_id) REFERENCES service_orders(id)
);
```

```sql
-- db_inventory
CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  sku VARCHAR(60) NOT NULL UNIQUE,
  name VARCHAR(180) NOT NULL,
  unit VARCHAR(10) NOT NULL,
  price DECIMAL(12,2) NOT NULL,
  stock DECIMAL(12,2) NOT NULL DEFAULT 0,
  minStock DECIMAL(12,2),
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL
);

CREATE TABLE inventory_movements (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  type VARCHAR(10) NOT NULL,
  reason VARCHAR(20) NOT NULL,
  quantity DECIMAL(12,2) NOT NULL,
  unitPrice DECIMAL(12,2),
  reference VARCHAR(60),
  movedAt DATETIME NOT NULL,
  CONSTRAINT FK_movement_product FOREIGN KEY (product_id) REFERENCES products(id)
);

CREATE TABLE reservations (
  id INT AUTO_INCREMENT PRIMARY KEY,
  product_id INT NOT NULL,
  status VARCHAR(30) NOT NULL,
  quantity DECIMAL(12,2) NOT NULL,
  reference VARCHAR(60),
  referenceType VARCHAR(30),
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL,
  CONSTRAINT FK_reservation_product FOREIGN KEY (product_id) REFERENCES products(id)
);
```

```sql
-- db_financeiro
CREATE TABLE accounts_receivable (
  id INT AUTO_INCREMENT PRIMARY KEY,
  clientName VARCHAR(120) NOT NULL,
  serviceOrderNumber VARCHAR(40),
  dueDate DATE NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  status VARCHAR(20) NOT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL
);

CREATE TABLE accounts_payable (
  id INT AUTO_INCREMENT PRIMARY KEY,
  supplierName VARCHAR(120) NOT NULL,
  documentNumber VARCHAR(40),
  dueDate DATE NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  status VARCHAR(20) NOT NULL,
  createdAt DATETIME NOT NULL,
  updatedAt DATETIME NOT NULL
);

CREATE TABLE cash_flow (
  id INT AUTO_INCREMENT PRIMARY KEY,
  accountName VARCHAR(80) NOT NULL,
  type VARCHAR(10) NOT NULL,
  amount DECIMAL(12,2) NOT NULL,
  date DATE NOT NULL,
  description VARCHAR(200),
  referenceType VARCHAR(40),
  referenceId VARCHAR(60)
);
```

> Se preferir, adicione Doctrine Migrations (`composer require doctrine/migrations`) em cada serviço e gere os esquemas via CLI.

### Importando os scripts `.sql`

Os arquivos `sql/workshop.sql`, `sql/inventory.sql` e `sql/financeiro.sql` estão na raiz do projeto. Importar cada um com `docker compose exec` (use `-T` para desativar o pseudo‑TTY):

```bash
docker compose exec -T db_workshop    mysql -uroot -proot db_workshop    < sql/workshop.sql
docker compose exec -T db_inventory   mysql -uroot -proot db_inventory   < sql/inventory.sql
docker compose exec -T db_financeiro  mysql -uroot -proot db_financeiro  < sql/financeiro.sql
```

Depois disso, as APIs já podem persistir dados nos bancos.

> Caso já existam tabelas criadas, ajuste a estrutura (novas colunas em `service_orders` e `checkins`,
> além das tabelas `suppliers`, `quotes`, `client_history` e `checkin_history`) via Doctrine Migrations ou
> `ALTER TABLE` antes de subir os serviços. Ex.:
>
> ```sql
> CREATE TABLE IF NOT EXISTS client_history (
>   id INT AUTO_INCREMENT PRIMARY KEY,
>   client_id INT NOT NULL,
>   action VARCHAR(40) NOT NULL,
>   payload JSON NOT NULL,
>   createdAt DATETIME NOT NULL,
>   CONSTRAINT FK_client_history_client
>     FOREIGN KEY (client_id) REFERENCES clients(id) ON DELETE CASCADE
> );
>
> ALTER TABLE checkins
>   ADD COLUMN damages JSON NULL,
>   ADD COLUMN photos JSON NULL,
>   DROP FOREIGN KEY FK_checkin_order,
>   ADD CONSTRAINT FK_checkin_service_order FOREIGN KEY (service_order_id)
>     REFERENCES service_orders(id) ON DELETE SET NULL;
>
> CREATE TABLE IF NOT EXISTS checkin_history (
>   id INT AUTO_INCREMENT PRIMARY KEY,
>   checkin_id INT NOT NULL,
>   action VARCHAR(40) NOT NULL,
>   payload JSON NOT NULL,
>   createdAt DATETIME NOT NULL,
>   CONSTRAINT FK_checkin_history_checkin
>     FOREIGN KEY (checkin_id) REFERENCES checkins(id) ON DELETE CASCADE
> );
> ```
>
> As fotos de check-in são persistidas no diretório configurado por `CHECKIN_STORAGE_PATH`
> (padrão: `/var/www/storage/checkins`). O `docker-compose.yml` já monta esse caminho em
> `storage/checkins/` na máquina host; em produção, aponte-o para um volume durável.

## Frontend (React + Vite)

- Código em `frontend/` com React + TypeScript + React Query.
- Copie `.env.example` para `.env` se desejar alterar a URL da API. Por padrão, o app usa
  `VITE_API_URL=/api` (rota interna) e `VITE_PROXY_TARGET=http://localhost:9087` durante o
  desenvolvimento local.
- Desenvolvimento local:

  ```bash
  cd frontend
  npm install
  npm run dev
  # abre em http://localhost:5173 (proxy para o gateway)
  ```

- Build/produção já faz parte de `docker compose up --build` e serve os artefatos via Nginx em `http://localhost:3000`.
- A interface inicia em uma tela de login dedicada (já preenchida com `admin` / `admin123`). O token JWT é gerenciado internamente — o usuário não precisa lidar com cópias ou colagens.
- Sessões expiradas ou inválidas redirecionam o usuário automaticamente para o login, exibindo o motivo e solicitando nova autenticação.
- Após autenticar-se, o dashboard apresenta os módulos:
  - **Cadastros** – gestão de clientes (com edição e histórico), veículos (com selects de marca/modelo) e fornecedores;
  - **Configurações** – gestão de marcas e modelos de veículos com busca inteligente;
  - **Recepção & Check-in** – checklist com quilometragem, combustível, avarias, upload de fotos
    (armazenadas em volume compartilhado), edição de dados e histórico completo de alterações;
  - **Comercial / Orçamentos** – criação de orçamento item a item, atualização de status e conversão em OS;
  - **Operações / OS**, **Estoque & Reservas** e **Financeiro (AR)** já integrados aos serviços existentes.
  - As fotos enviadas nos check-ins ficam armazenadas em `storage/checkins/` (volume compartilhado
    montado no container `workshop-service`) e podem ser acessadas pelos links exibidos na tabela.

## Endpoints principais

O gateway expõe:

- `POST /auth/login` – gera JWT.
- `GET  /auth/verify` – health check/validação manual.
- `GET|POST /workshop/api/clients` – lista/cadastra clientes.
- `PATCH /workshop/api/clients/{id}` – atualiza dados cadastrais.
- `GET /workshop/api/clients/{id}/history` – histórico de alterações do cliente.
- `GET|POST /workshop/api/vehicles` – veículos por cliente.
- `GET|POST|PUT|DELETE /workshop/api/brands` – marcas de veículos.
- `GET|POST|PUT|DELETE /workshop/api/models` – modelos de veículos.
- `GET|POST /workshop/api/suppliers` – fornecedores.
- `GET|POST /workshop/api/checkins` – recepção e checklist.
- `PATCH /workshop/api/checkins/{id}` – editar chegada, checklist, danos, OS vinculada.
- `GET /workshop/api/checkins/{id}/history` – histórico de alterações e uploads.
- `POST /workshop/api/checkins/{id}/photos` – upload (multipart/form-data) de imagens do check-in.
- `GET /workshop/api/checkins/{id}/photos/{filename}` – download seguro das imagens armazenadas.
- `GET|POST /workshop/api/quotes` – orçamentos.
- `GET /workshop/api/quotes/{id}` – detalhes do orçamento.
- `PATCH /workshop/api/quotes/{id}/status` – atualização de status (`draft`, `sent`, `approved`, ...).
- `POST /workshop/api/quotes/{id}/convert` – gera uma OS a partir do orçamento aprovado.
- `GET|POST /workshop/api/service-orders`
- `GET /workshop/api/service-orders/{id}`
- `PATCH /workshop/api/service-orders/{id}/status`
- `GET|POST /inventory/api/products`
- `GET|POST /inventory/api/products/{id}/movements`
- `GET|POST /inventory/api/reservations`
- `GET /inventory/api/movements` – timeline unificada das últimas movimentações (param `limit` opcional).
- `GET|POST /financeiro/api/receivables`
- `GET|POST /financeiro/api/payables`
- `GET|POST /financeiro/api/cash-flow`

Todos os endpoints (exceto `/auth/*`) exigem `Authorization: Bearer`.

## Funcionalidades de Marcas e Modelos

O sistema agora inclui gestão completa de marcas e modelos de veículos:

### Backend (workshop-service)
- **Entidades**: `Brand` e `Model` com relacionamentos
- **APIs REST**: CRUD completo para marcas e modelos
- **Busca**: Endpoints com filtros por nome e marca
- **Validação**: Prevenção de duplicatas e validações de integridade

### Frontend (React)
- **Página Configurações**: Interface dedicada para gerenciar marcas e modelos
- **Selects Inteligentes**: Componentes com busca em tempo real
- **Validação**: Modelo depende da marca selecionada
- **UX**: Interface intuitiva com modais para criar/editar

### Banco de Dados
- **Tabelas**: `brands` e `models` no banco `db_workshop`
- **Dados Iniciais**: 10 marcas e 40+ modelos pré-cadastrados
- **Relacionamentos**: Foreign keys e constraints de integridade

### Como Usar
1. **Configurar**: Acesse `/configuracoes` para gerenciar marcas/modelos
2. **Cadastrar Veículo**: Use os selects com busca em `/cadastros`
3. **Buscar**: Digite para filtrar opções em tempo real
4. **Validar**: Sistema previne inconsistências automaticamente

## Estrutura dos serviços

Cada serviço segue o mesmo layout:

```
<service>/
├── bootstrap/           # App + Doctrine bootstrap
├── public/index.php     # Execução tradicional (php -S)
├── swoole-server.php    # Worker HTTP de longa duração
└── src/
    ├── Controllers/
    ├── Entities/
    ├── Repositories/
    └── Services/
```

Os repositórios recebem o `EntityManager`, enquanto os serviços encapsulam regras simples e os controllers retornam JSON.

## Testes rápidos

```bash
# Criar cliente
curl -X POST http://localhost:9087/workshop/api/clients \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"name":"João da Silva","phone":"+55 11 99999-0000"}'

# Listar marcas
curl -X GET http://localhost:9087/workshop/api/brands \
  -H "Authorization: Bearer $TOKEN"

# Listar modelos por marca
curl -X GET "http://localhost:9087/workshop/api/models?brandId=1" \
  -H "Authorization: Bearer $TOKEN"

# Cadastrar veículo (usando IDs de marca e modelo)
curl -X POST http://localhost:9087/workshop/api/vehicles \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"clientId":1,"plate":"ABC1D23","brandId":6,"modelId":25,"year":2022}'

# Criar OS
curl -X POST http://localhost:9087/workshop/api/service-orders \
  -H "Authorization: Bearer $TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"clientId":1,"vehicleId":1,"items":[{"type":"service","description":"Troca de óleo","qty":1,"unitPrice":120.0}],"total":120.0}'
```

## Personalizações rápidas

1. **Usuários/roles** – ajuste `AuthService`.
2. **Validações** – adicione middleware de validação (ex.: `respect/validation`) nos controllers.
3. **Circuit breaker / retries** – expanda `FinanceIntegrationService` com políticas de retry do Guzzle.
4. **Observabilidade** – plugue Monolog ou envie métricas para Prometheus.
5. **Jobs assíncronos** – adicione um worker separado para conciliações, geração de NF-e, etc.

## Próximos passos sugeridos

- Incluir migrations e seeds automáticos.
- Adicionar testes de integração (PHPUnit ou Pest) com containers.
- Implementar versionamento de API (`/api/v1/...`) e documentação (OpenAPI/Swagger).
- Conectar storage de arquivos (GridFS, S3, etc.) para armazenar fotos e XML de NF-e/NFS-e.

---

Projeto base para acelerar o desenvolvimento de um ERP de oficina em produção. Ajuste nomes, validações e integrações conforme o domínio da sua oficina.
