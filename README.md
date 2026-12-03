# Agenda de Contatos (React + Express + MySQL)

Aplicação de agenda com cadastro de contatos (nome, sobrenome e telefone), persistência em MySQL e verificação de duplicidade **apenas pelo nome**. Inclui o desafio extra: um contato pode ter vários telefones, exibidos agrupados.

## Como funciona a duplicidade

1. Ao cadastrar, o front chama `GET /api/contatos/verificar?nome=...` (comparação sem diferenciar maiúsculas/minúsculas).
2. Se já existir contato com o mesmo nome, abre um diálogo perguntando se o novo telefone deve ser adicionado a um contato existente.
   - **Sim** → `POST /api/contatos/:id/telefones` (se houver mais de um contato com esse nome, o usuário escolhe qual).
   - **Não** → `POST /api/contatos` cria um novo contato normalmente.
3. Se não existir, cria o contato direto.

## Estrutura

```
agenda/
├── backend/    API Express + MySQL (schema.sql, server.js)
└── frontend/   React + Vite
```

Tabelas: `contatos (id, nome, sobrenome)` e `telefones (id, contato_id, numero)` — relação 1 contato : N telefones.

## Como rodar

### 1. Banco de dados
```bash
mysql -u root -p < backend/schema.sql
```

### 2. Backend
```bash
cd backend
cp .env.example .env     # edite DB_PASSWORD (e o que mais precisar)
npm install
npm start                # http://localhost:3001
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev              # http://localhost:5173
```

O Vite encaminha as chamadas `/api` para o backend (porta 3001), então não há problema de CORS no desenvolvimento.

## Rotas da API

| Método | Rota                          | Descrição                                   |
|--------|-------------------------------|---------------------------------------------|
| GET    | `/api/contatos`               | Lista contatos com telefones agrupados      |
| GET    | `/api/contatos/verificar`     | Busca contatos com o mesmo `nome`           |
| POST   | `/api/contatos`               | Cria contato (nome, sobrenome, telefone)    |
| POST   | `/api/contatos/:id/telefones` | Adiciona telefone a um contato existente    |
