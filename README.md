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
baseURL: "http://192.168.0.10:3000"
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
POST /auth/register
```

### Body

```json
{
  "name": "João Silva",
  "email": "joao@email.com",
  "password": "123456"
}
```

---

## Login

```http
POST /auth/login
```

### Body

```json
{
  "email": "joao@email.com",
  "password": "123456"
}
```

### Resposta

```json
{
  "user": {
    "id": "id_usuario",
    "name": "João Silva",
    "email": "joao@email.com"
  },
  "token": "jwt_token"
}
```

---

# Categories

## Listar categorias

```http
GET /categories
```

### Headers

```http
Authorization: Bearer TOKEN
```

---

## Criar categoria

```http
POST /categories
```

### Body

```json
{
  "name": "health",
  "displayName": "Saúde",
  "icon": "favorite",
  "background": "#FFB6B6",
  "isIncome": false
}
```

---

## Atualizar categoria

```http
PUT /categories/:id
```

### Body

```json
{
  "displayName": "Saúde e Bem-estar"
}
```

---

## Excluir categoria

```http
DELETE /categories/:id
```

---

# Transactions

## Listar transações

```http
GET /transactions
```

---

## Filtrar transações

```http
GET /transactions?month=4&year=2026
```

---

## Criar transação

```http
POST /transactions
```

### Body

```json
{
  "description": "Salário",
  "value": 3500.50,
  "date": "2026-04-29",
  "categoryId": "ID_DA_CATEGORIA"
}
```

---

## Atualizar transação

```http
PUT /transactions/:id
```

---

## Excluir transação

```http
DELETE /transactions/:id
```

---

# Validações

## Erro de validação

Status:

```http
400
```

Resposta:

```json
{
  "error": "Dados inválidos",
  "details": []
}
```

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
