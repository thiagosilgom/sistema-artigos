# Sistema de Artigos

Sistema de gerenciamento de usuários e artigos com autenticação JWT e controle de permissões.

## Tecnologias

- **NestJS** - Framework Node.js
- **PostgreSQL** - Banco de dados
- **TypeORM** - ORM
- **JWT** - Autenticação
- **Swagger** - Documentação da API
- **Docker** - Containerização

## Estrutura do Projeto

```
src/
├── articles/          # Módulo de artigos
├── auth/              # Módulo de autenticação (guards, strategies, decorators)
├── users/             # Módulo de usuários
├── permissions/       # Módulo de permissões
├── entities/          # Entidades do banco de dados
├── dto/               # Data Transfer Objects e validadores customizados
├── common/            # Código compartilhado (pipes, etc)
├── config/            # Configurações (database, typeorm, seed)
├── migrations/        # Migrações do banco
└── scripts/           # Scripts utilitários (init-db)
```

## Pré-requisitos

- Docker e Docker Compose instalados

## Instalação e Execução

### Execução com Docker Compose

O único comando necessário para subir toda a aplicação é:

```bash
docker compose up --build
```

Este comando irá automaticamente:
- Instalar todas as dependências npm
- Compilar o projeto TypeScript
- Criar e configurar o banco de dados PostgreSQL
- Executar todas as migrations
- Criar as permissões (admin, editor, reader)
- Criar o usuário root inicial
- Iniciar a aplicação na porta 3000

**Não é necessário** configurar variáveis de ambiente, instalar dependências manualmente ou executar comandos npm separadamente. Tudo é feito automaticamente pelo Docker Compose.

Após alguns segundos, a aplicação estará disponível em:
- **API**: http://localhost:3000
- **Swagger**: http://localhost:3000/swagger

### Parar a aplicação

Para parar os containers:
```bash
docker compose down
```

Para parar e remover os volumes (limpar o banco de dados):
```bash
docker compose down -v
```

### Desenvolvimento Local (Opcional)

Se preferir executar localmente sem Docker:

1. Instale as dependências:
```bash
npm install
```

2. Configure as variáveis de ambiente criando um arquivo `.env`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_USERNAME=postgres
DB_PASSWORD=postgres
DB_DATABASE=sistema_artigos
JWT_SECRET=your-secret-key-change-in-production
PORT=3000
```

3. Certifique-se de que o PostgreSQL está rodando e execute as migrations:
```bash
npm run init:db
```

4. Inicie o servidor de desenvolvimento:
```bash
npm run start:dev
```

## Usuário Root

Após a inicialização, um usuário root é criado automaticamente:

- **Email**: admin@example.com
- **Senha**: admin123
- **Permissão**: admin

## Documentação Swagger

A documentação completa da API está disponível através do Swagger UI.

### Acessando o Swagger

1. Após iniciar a aplicação, acesse: http://localhost:3000/swagger

2. O Swagger UI exibirá todos os endpoints disponíveis organizados por módulos:
   - **auth** - Autenticação
   - **permissions** - Listagem de permissões disponíveis
   - **users** - Gerenciamento de usuários
   - **articles** - Gerenciamento de artigos

### Usando o Swagger

1. **Autenticação**:
   - Vá até o endpoint `POST /auth/login`
   - Clique em "Try it out"
   - Preencha os dados de login (use o usuário root):
     ```json
     {
       "email": "admin@example.com",
       "password": "admin123"
     }
     ```
   - Execute e copie o `access_token` retornado

2. **Autorização**:
   - Clique no botão **"Authorize"** no topo da página do Swagger
   - Cole o token no campo (formato: `Bearer <token>` ou apenas `<token>`)
   - Clique em "Authorize" e depois "Close"

3. **Testar Endpoints**:
   - Agora você pode testar todos os endpoints protegidos diretamente pelo Swagger
   - Todos os endpoints protegidos requerem autenticação JWT

4. **Criar usuário com permissão**:
   - Primeiro, liste as permissões disponíveis usando `GET /permissions`
   - Use o nome da permissão desejada (ex: "admin", "editor", "reader")
   - Ao criar um usuário com `POST /users`, **é obrigatório** incluir o campo `permissionName` com o nome da permissão:
     ```json
     {
       "name": "Editor User",
       "email": "editor@example.com",
       "password": "senha123",
       "permissionName": "editor"
     }
     ```
   - Para atualizar a permissão de um usuário existente, use `PATCH /users/:id` com o campo `permissionName`
   - Cada usuário deve ter obrigatoriamente uma permissão
   - O usuário root criado automaticamente possui a permissão `admin`
   - **Validação**: O sistema valida automaticamente se o `permissionName` informado existe no banco de dados. Se a permissão não for encontrada, retornará erro 400 com a mensagem "Permissão inválida"

## Permissões

O sistema possui três níveis de permissão controlados por colunas booleanas na tabela `permissions`:

### Admin
- `canManageUsers`: true
- `canReadUsers`: true
- `canManageArticles`: true
- `canReadArticles`: true

**Permissões**: Gerenciar usuários (CRUD completo), ler usuários, gerenciar artigos (CRUD completo) e ler artigos.

### Editor
- `canManageUsers`: false
- `canReadUsers`: false
- `canManageArticles`: true
- `canReadArticles`: true

**Permissões**: Ler artigos, criar artigos, editar artigos (próprios e de outros editores) e excluir artigos (próprios e de outros editores).

### Reader
- `canManageUsers`: false
- `canReadUsers`: false
- `canManageArticles`: false
- `canReadArticles`: true

**Permissões**: Apenas ler artigos (listar todos e visualizar por ID).

## Endpoints Principais

### Autenticação
- `POST /auth/login` - Login e obtenção de token JWT

### Usuários
- `POST /users` - Criar usuário (requer `canManageUsers`)
- `GET /users` - Listar todos os usuários (requer `canReadUsers`)
- `GET /users/:id` - Buscar usuário por ID (requer `canReadUsers`)
- `PATCH /users/:id` - Atualizar usuário (requer `canManageUsers`)
- `DELETE /users/:id` - Excluir usuário (requer `canManageUsers`)

### Permissões
- `GET /permissions` - Listar todas as permissões disponíveis (requer `canManageUsers`)

### Artigos
- `POST /articles` - Criar artigo (requer `canManageArticles`)
- `GET /articles` - Listar todos os artigos (requer `canReadArticles`)
- `GET /articles/:id` - Buscar artigo por ID (requer `canReadArticles`)
- `PATCH /articles/:id` - Atualizar artigo (requer `canManageArticles`)
- `DELETE /articles/:id` - Excluir artigo (requer `canManageArticles`)

## Scripts Disponíveis

```bash
npm run build              # Compilar o projeto
npm run start              # Iniciar em modo produção
npm run start:dev          # Iniciar em modo desenvolvimento
npm run init:db            # Executar migrations e seed
npm run migration:run      # Executar migrations
npm run migration:revert   # Reverter última migration
```

## Estrutura de Dados

### Usuário
- id (UUID)
- name (string)
- email (string, único)
- password (string, hash) - **nunca retornado nas respostas da API**
- permissionName (string, referência ao nome da permissão)
- permission (relação many-to-one com Permission)
- createdAt (timestamp)
- updatedAt (timestamp)

### Artigo
- id (UUID)
- title (string)
- content (text)
- authorId (UUID, referência ao usuário)
- author (relação many-to-one)
- createdAt (timestamp)
- updatedAt (timestamp)

### Permissão
- name (string, **chave primária**)
- description (string)
- canManageUsers (boolean) - Permite gerenciar usuários
- canReadUsers (boolean) - Permite ler usuários
- canManageArticles (boolean) - Permite gerenciar artigos
- canReadArticles (boolean) - Permite ler artigos

## Observações Importantes

- A aplicação é headless (sem interface gráfica)
- Todas as rotas (exceto login) requerem autenticação JWT
- O token JWT expira em 24 horas
- As senhas são armazenadas com hash usando bcrypt e **nunca são retornadas** nas respostas da API
- Os endpoints seguem a semântica REST
- **Cada usuário deve ter obrigatoriamente uma permissão** atribuída
- A tabela de permissões usa o campo `name` como chave primária (sem campo `id`)
- As permissões são controladas por colunas booleanas (`canManageUsers`, `canReadUsers`, `canManageArticles`, `canReadArticles`)
- A validação de permissões é feita automaticamente pelos guards do NestJS através do decorator `@RequirePermission`
- O controle de acesso é granular: cada endpoint verifica a permissão booleana específica necessária para a operação
- **Validação dinâmica**: O sistema valida se as permissões informadas existem no banco de dados, permitindo adicionar novas permissões sem alterar o código
- **Validação de IDs**: Os endpoints que recebem ID como parâmetro (`/users/:id`, `/articles/:id`) validam automaticamente se o ID possui formato UUID válido. IDs inválidos retornam erro 400 com a mensagem "ID inválido"
