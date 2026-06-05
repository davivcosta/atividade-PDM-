# Gestão Financeira App

Aplicação full-stack de gestão financeira desenvolvida com:

## Stack

### Frontend

* Expo
* React Native
* JavaScript
* React Navigation
* Axios
* AsyncStorage
* react-native-chart-kit

### Backend

* Node.js
* Express
* PostgreSQL (Neon)
* Prisma ORM
* JWT
* bcryptjs
* Zod
* dotenv
* cors

---

# Funcionalidades

## Autenticação

* Cadastro de usuário
* Login com JWT
* Persistência de sessão

## Categorias

* Categorias padrão
* Categorias customizadas
* Edição de categorias
* Exclusão de categorias customizadas

## Transações

* Cadastro de receitas e despesas
* Edição de transações
* Exclusão de transações
* Filtro por mês e ano

## Resumo Financeiro

* Total de receitas
* Total de despesas
* Saldo
* Gráfico de pizza por categoria

---

# Estrutura do Projeto

```bash
gestao-financeira/
│
├── backend/
│   ├── prisma/
│   ├── src/
│   ├── postman/
│   ├── .env
│   ├── package.json
│
├── frontend/
│   ├── src/
│   ├── App.js
│   ├── package.json
```

---

# Requisitos

## Necessário instalar

### Node.js

Versão recomendada:

* Node 20+

Download:
https://nodejs.org/

---

## PostgreSQL local com pgAdmin 4

Use o pgAdmin 4 para gerenciar seu servidor PostgreSQL local. Configure um banco de dados local e use a connection string apropriada no `.env`.

---

## Expo CLI

```bash
npm install -g expo-cli
```

---

# Configuração do Backend

## 1. Entrar na pasta backend

```bash
cd backend
```

---

## 2. Instalar dependências

```bash
npm install
```

Dependências esperadas:

```bash
npm install express cors dotenv jsonwebtoken bcryptjs zod @prisma/client
```

Dependências de desenvolvimento:

```bash
npm install -D prisma nodemon
```

---

## 3. Configurar variáveis ambiente

Criar arquivo:

```bash
.env
```

Exemplo:

```env
DATABASE_URL="postgresql://usuario:senha@localhost:5432/nome_do_banco?schema=public"

PORT=3000

JWT_SECRET="troque_essa_chave"

JWT_EXPIRES_IN="7d"
```

---

# Configuração Prisma

## Inicializar Prisma

Se o diretório `prisma/` já existir no projeto, pule este passo. Ele é necessário apenas quando você estiver iniciando um projeto novo com Prisma.

Caso precise iniciar do zero:

```bash
npx prisma init
```

---

## Rodar migration

```bash
npm run prisma:migrate
```

> Se você já tiver um arquivo `prisma/schema.prisma`, execute apenas este comando depois de configurar `DATABASE_URL`.

---

## Gerar Prisma Client

```bash
npm run prisma:generate
```

---

## Rodar seed

```bash
npm run prisma:seed
```

---

# Executar Backend

## Desenvolvimento

```bash
npm run dev
```

Servidor:

```bash
http://localhost:3000
```

---

# Configuração Frontend

## Entrar na pasta frontend

```bash
cd frontend
```

---

## Instalar dependências

```bash
npm install
```

> Se você já tiver o app Expo existente no diretório `frontend`, não execute `npx create-expo-app .`, pois ele pode sobrescrever arquivos.

Instalar bibliotecas:

```bash
npm install axios
```

Instalar dependências nativas compatíveis com Expo:

```bash
npx expo install @react-navigation/native @react-navigation/native-stack react-native-screens react-native-safe-area-context react-native-gesture-handler react-native-reanimated @react-native-async-storage/async-storage react-native-svg @react-native-picker/picker
```

---

# Configuração da URL da API

## Android Emulator

```js
http://10.0.2.2:3000
```

---

## iOS Simulator

```js
http://localhost:3000
```

---

## Celular físico

Usar IP da máquina:

```js
http://192.168.0.10:3000
```

Exemplo:

```js
baseURL: "endpoint"
```

---

# Executar Frontend

```bash
npx expo start
```

---

# Health Check

## Endpoint

```http
GET /
```

## Resposta

```json
{
  "ok": true,
  "name": "gestao-financeira-api"
}
```

---

# Endpoints da API

# Auth

## Registrar usuário

```http
POST /api/auth/register
```

### Body

```json
{
  "name": "João Silva",
  "email": "joao@email.com",
  "password": "123456"
}
```

### Resposta (201)

```json
{
  "user": {
    "id": "uuid",
    "name": "João Silva",
    "email": "joao@email.com"
  }
}
```

---

## Login

```http
POST /api/auth/login
```

### Body

```json
{
  "email": "joao@email.com",
  "password": "123456"
}
```

### Resposta (200)

```json
{
  "user": {
    "id": "uuid",
    "name": "João Silva",
    "email": "joao@email.com"
  },
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
}
```

---

## Obter usuário autenticado

```http
GET /api/auth/me
```

### Headers

```http
Authorization: Bearer TOKEN
```

### Resposta (200)

```json
{
  "user": {
    "id": "uuid",
    "name": "João Silva",
    "email": "joao@email.com"
  }
}
```

---

# Categories

## Listar categorias

```http
GET /api/categories
```

### Headers

```http
Authorization: Bearer TOKEN
```

### Resposta (200)

```json
{
  "ok": true,
  "categories": [
    {
      "id": "uuid",
      "name": "receita",
      "displayName": "Receita",
      "icon": "trending-up",
      "background": "#90EE90",
      "isIncome": true,
      "isDefault": true,
      "userId": null,
      "createdAt": "2026-06-05T...",
      "updatedAt": "2026-06-05T..."
    }
  ]
}
```

---

## Criar categoria customizada

```http
POST /api/categories
```

### Headers

```http
Authorization: Bearer TOKEN
Content-Type: application/json
```

### Body

```json
{
  "name": "health",
  "displayName": "Saúde",
  "icon": "heart",
  "background": "#FFB6B6",
  "isIncome": false
}
```

### Resposta (201)

```json
{
  "ok": true,
  "category": {
    "id": "uuid",
    "name": "health",
    "displayName": "Saúde",
    "icon": "heart",
    "background": "#FFB6B6",
    "isIncome": false,
    "isDefault": false,
    "userId": "user_uuid",
    "createdAt": "2026-06-05T...",
    "updatedAt": "2026-06-05T..."
  }
}
```

---

## Atualizar categoria

```http
PUT /api/categories/:id
```

### Headers

```http
Authorization: Bearer TOKEN
Content-Type: application/json
```

### Body (campos opcionais)

```json
{
  "displayName": "Saúde e Bem-estar",
  "background": "#FFD700"
}
```

### Resposta (200)

```json
{
  "ok": true,
  "category": { ... }
}
```

---

## Excluir categoria

```http
DELETE /api/categories/:id
```

### Headers

```http
Authorization: Bearer TOKEN
```

### Resposta (200)

```json
{
  "ok": true
}
```

### Erro (400 - categoria padrão)

```json
{
  "error": "Categorias padrão não podem ser excluídas"
}
```

---

# Transactions

## Listar todas as transações

```http
GET /api/transactions
```

### Headers

```http
Authorization: Bearer TOKEN
```

### Resposta (200)

```json
{
  "ok": true,
  "transactions": [
    {
      "id": "uuid",
      "description": "Salário",
      "value": 3500.50,
      "date": "2026-04-29T00:00:00Z",
      "userId": "user_uuid",
      "categoryId": "category_uuid",
      "category": {
        "id": "category_uuid",
        "name": "income",
        "displayName": "Receita",
        "isIncome": true
      },
      "createdAt": "2026-06-05T...",
      "updatedAt": "2026-06-05T..."
    }
  ]
}
```

---

## Filtrar transações por mês

```http
GET /api/transactions?month=4&year=2026
```

### Headers

```http
Authorization: Bearer TOKEN
```

### Query Parameters

- `month` (obrigatório se year fornecido): número do mês (1-12)
- `year` (obrigatório se month fornecido): ano (ex: 2026)

### Resposta (200)

```json
{
  "ok": true,
  "transactions": [...]
}
```

---

## Criar transação

```http
POST /api/transactions
```

### Headers

```http
Authorization: Bearer TOKEN
Content-Type: application/json
```

### Body

```json
{
  "description": "Salário",
  "value": 3500.50,
  "date": "2026-04-29",
  "categoryId": "category_uuid"
}
```

### Resposta (201)

```json
{
  "ok": true,
  "transaction": {
    "id": "uuid",
    "description": "Salário",
    "value": 3500.50,
    "date": "2026-04-29T00:00:00Z",
    "userId": "user_uuid",
    "categoryId": "category_uuid",
    "category": { ... },
    "createdAt": "2026-06-05T...",
    "updatedAt": "2026-06-05T..."
  }
}
```

---

## Atualizar transação

```http
PUT /api/transactions/:id
```

### Headers

```http
Authorization: Bearer TOKEN
Content-Type: application/json
```

### Body (campos opcionais)

```json
{
  "description": "Salário atualizado",
  "value": 3600,
  "date": "2026-04-30"
}
```

### Resposta (200)

```json
{
  "ok": true,
  "transaction": { ... }
}
```

---

## Excluir transação

```http
DELETE /api/transactions/:id
```

### Headers

```http
Authorization: Bearer TOKEN
```

### Resposta (200)

```json
{
  "ok": true
}
```

---

# Autenticação

Todos os endpoints (exceto `/auth/register`, `/auth/login` e `/`) requerem o header:

```http
Authorization: Bearer <TOKEN>
```

O token é obtido ao fazer login e deve ser incluído em todas as requisições protegidas.

---

# Erros Comuns

## 400 - Dados inválidos

```json
{
  "error": "Dados inválidos",
  "details": [
    { "path": ["email"], "message": "Invalid email" }
  ]
}
```

---

## 401 - Sem autenticação

```json
{
  "error": "Token ausente"
}
```

ou

```json
{
  "error": "Token inválido"
}
```

---

## 403 - Sem permissão

```json
{
  "error": "Sem permissão para editar esta categoria"
}
```

---

## 404 - Não encontrado

```json
{
  "error": "Categoria não encontrada"
}
```

---

# Testando com Postman

1. Importe a collection em `backend/postman/collection.json`
2. Configure a variável `baseUrl` para `http://localhost:3000`
3. Execute na ordem:
   - `Register`
   - `Login (save token)`
   - `Get Current User`
   - `Get Categories`
   - `Create Category`
   - `Create Transaction`
   - Outros endpoints conforme necessário

---

# Queries SQL para testar banco

# Listar usuários

```sql
SELECT * FROM "User";
```

---

# Listar categorias

```sql
SELECT * FROM "Category";
```

---

# Listar categorias padrão

```sql
SELECT * FROM "Category"
WHERE "isDefault" = true;
```

---

# Listar transações

```sql
SELECT * FROM "Transaction";
```

---

# Listar transações com categoria

```sql
SELECT
  t.id,
  t.description,
  t.value,
  t.date,
  c."displayName" AS category
FROM "Transaction" t
JOIN "Category" c
ON c.id = t."categoryId";
```

---

# Receitas totais

```sql
SELECT SUM(t.value)
FROM "Transaction" t
JOIN "Category" c
ON c.id = t."categoryId"
WHERE c."isIncome" = true;
```

---

# Despesas totais

```sql
SELECT SUM(t.value)
FROM "Transaction" t
JOIN "Category" c
ON c.id = t."categoryId"
WHERE c."isIncome" = false;
```

---

# Saldo total

```sql
SELECT
(
  SELECT COALESCE(SUM(t.value),0)
  FROM "Transaction" t
  JOIN "Category" c
  ON c.id = t."categoryId"
  WHERE c."isIncome" = true
)
-
(
  SELECT COALESCE(SUM(t.value),0)
  FROM "Transaction" t
  JOIN "Category" c
  ON c.id = t."categoryId"
  WHERE c."isIncome" = false
)
AS balance;
```

---

# Transações por mês

```sql
SELECT *
FROM "Transaction"
WHERE EXTRACT(MONTH FROM date) = 4
AND EXTRACT(YEAR FROM date) = 2026;
```

---

# Seed padrão

Categorias criadas automaticamente:

* Receita
* Alimentação
* Transporte
* Lazer
* Educação

---

# Testes no Postman

## Importar collection

Arquivo:

```bash
backend/postman/collection.json
```

---

## Variável de ambiente

```bash
baseUrl = http://localhost:3000
```

---

## Fluxo recomendado

1. Registrar usuário
2. Fazer login
3. Copiar token
4. Testar rotas protegidas
5. Criar categoria
6. Criar transação
7. Testar filtros

---

# Scripts úteis

## Backend

```bash
npm run dev
```

```bash
npm run start
```

---

## Prisma Studio

Abrir banco visualmente:

```bash
npx prisma studio
```

---

# Autor

Projeto desenvolvido para fins de estudo utilizando:

* React Native
* Node.js
* Prisma ORM
* PostgreSQL Neon
