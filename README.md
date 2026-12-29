# Habit Tracker

Aplicacao web para cadastro e acompanhamento de habitos. O projeto usa React,
TypeScript, Redux Toolkit e Supabase para autenticacao e persistencia.

## Visao geral

O dashboard permite cadastrar, editar, arquivar, reativar e excluir habitos,
navegar pelo calendario, selecionar datas anteriores e registrar ou remover
conclusoes. O estado do Redux representa a interface e os dados sao carregados
e gravados no Supabase.

## Tecnologias

| Camada | Tecnologia |
| --- | --- |
| Interface | React 18 |
| Linguagem | TypeScript |
| Estado global | Redux Toolkit |
| Integracao React + Redux | React Redux |
| Estilos | styled-components |
| Banco e API | Supabase PostgreSQL |
| Autenticacao | Supabase Auth com e-mail e senha |
| Inicializacao | Create React App |
| Testes | Jest + React Testing Library |

## Funcionalidades

- Cadastro e login com e-mail e senha.
- Confirmacao por e-mail tratada pela interface.
- Sessao restaurada ao recarregar a pagina.
- Logout que limpa os dados Redux do usuario atual.
- CRUD de habitos com nome, descricao, cor e dias da semana.
- Arquivamento com `archived_at` e reativacao com `archived_at = null`.
- Conclusoes por data local no formato `YYYY-MM-DD`.
- Pagina de conclusoes historicas para registrar dias esquecidos.
- Datas futuras bloqueadas no calendario.
- Conclusoes anteriores ao `createdAt` contando nas metricas e sequencias
  somente quando forem marcadas.
- Metricas de conclusao diaria e semanal.
- Sequencia atual e melhor sequencia.
- Frequencia semanal no grafico.
- Pesquisa com debounce, filtros e ordenacao.
- Notificacoes, perfil e preferencias persistidos no Supabase.
- Paginacao das consultas de conclusoes e notificacoes.
- Migracao opcional dos dados antigos de `localStorage`.
- Layout responsivo e controles acessiveis.

## Configuracao do ambiente

Instale as dependencias:

```bash
npm install
```

O projeto usa Create React App, portanto as variaveis publicas com prefixo
`REACT_APP_` ficam em `.env.local`:

```text
REACT_APP_SUPABASE_URL=https://berepfsmdfmzrvhadiol.supabase.co
REACT_APP_SUPABASE_ANON_KEY=sb_publishable_sua_chave_publica
```

Use `.env.example` como referencia. `.env.local` nao deve ser commitado.
Nunca use chave `service_role`, senha do banco ou outra chave secreta no
frontend.

Execute em desenvolvimento:

```bash
npm start
```

A aplicacao sera aberta em `http://localhost:3000`.

Comandos:

```bash
npm test -- --watchAll=false
npm run build
```

## Supabase

O projeto usa as tabelas ja existentes no projeto Supabase:

- `profiles`
- `habits`
- `habit_weekdays`
- `habit_completions`
- `notifications`
- `preference_settings`

O banco nao e criado nem alterado por esta aplicacao. Todas as operacoes
dependem das politicas RLS configuradas no Supabase. Dados sao separados pelo
`user_id` autenticado.

Consulte [BANCO_DE_DADOS.md](BANCO_DE_DADOS.md) para o esquema e a documentacao
de banco ja definida.

### Autenticacao

No cadastro:

- o nome e enviado em `options.data.name`;
- o signUp pode retornar sem sessao quando a confirmacao de e-mail esta ativa;
- nesse caso a interface solicita que o usuario confira o e-mail;
- a confirmacao e o login passam a usar a sessao autenticada.

No painel do Supabase, configure:

- provedor e-mail/senha ativo;
- confirmacao de e-mail conforme a politica desejada;
- Site URL apontando para o dominio publicado;
- Redirect URLs permitidas para o dominio publicado, especialmente se houver
  links de confirmacao ou reset de senha;
- para desenvolvimento local, adicione `http://localhost:3000` nas URLs permitidas.

## Persistencia e estado

O Redux fica como estado da interface. Os principais estados sao:

| Estado | Responsabilidade |
| --- | --- |
| `auth` | Sessao e feedback de autenticacao |
| `habits` | Habitos visiveis |
| `completions` | Conclusoes associadas a habitos e datas |
| `filters` | Pesquisa, filtro e ordenacao |
| `notifications` | Historico e estado de leitura |
| `profile` | Nome exibido no dashboard |
| `supabaseData` | Carregamento e erro da carga inicial |
| `writes` | Estado e erros das gravacoes |
| `migration` | Confirmacao e progresso da migracao |

Consultas paginadas sao usadas para conclusoes e notificacoes. O cliente nao
grava dados do Redux inteiro em uma unica chave no banco.

Datas locais sao convertidas com `getLocalDateKey()` e enviadas como
`YYYY-MM-DD`, sem `toISOString()`.

## Migracao do localStorage

A chave legada continua reconhecida:

```text
habit-tracker:redux-state:v1
```

Depois do login:

1. a aplicacao valida o JSON salvo;
2. mostra confirmacao com a quantidade de habitos e a conta selecionada;
3. salva um mapeamento separado por usuario;
4. reutiliza UUIDs existentes e faz upsert para evitar duplicidades;
5. preserva `createdAt`, conclusoes e status;
6. nao migra os habitos demonstrativos que nao foram alterados ou concluidos;
7. migra perfil, preferencias e notificacoes sem sobrescrever dados mais novos;
8. somente remove a chave antiga apos confirmar a carga no Supabase.

Se o usuario recusar ou houver falha, os dados antigos permanecem no
`localStorage` e podem ser tentados novamente.

## Regras historicas

Em uma data passada:

- habitos ativos previstos naquele dia da semana continuam visiveis;
- o `createdAt` nao impede a visualizacao de habitos em dias anteriores;
- dias anteriores ao cadastro sem marcacao nao contam como falha;
- um dia marcado conta como previsto e concluido;
- habitos arquivados nao aparecem na visualizacao historica;
- datas futuras nao podem ser selecionadas.

## Estrutura do projeto

```text
src/
├── components/
├── container/
├── lib/
│   └── supabase.ts
├── models/
├── pages/
├── store/
│   ├── slices/
│   ├── migration.ts
│   ├── supabaseDataSlice.ts
│   ├── supabaseWritesSlice.ts
│   ├── persistence.ts
│   ├── dashboardMetrics.ts
│   ├── streaks.ts
│   └── demoData.ts
├── App.tsx
└── index.tsx
```

## Testes

A suite cobre autenticacao com mock, carga paginada, gravacoes, migracao,
persistencia legada, calculo de sequencias, metricas, seletores, calendario,
filtros, notificacoes e componentes.

Execute todos:

```bash
npm test -- --watchAll=false
```

## Publicacao

Antes de publicar, configure:

1. Projeto Supabase com as tabelas e RLS ja existentes.
2. Autenticacao por e-mail/senha habilitada no Supabase.
3. Confirmacao de e-mail e politicas de cadastro conforme o ambiente.
4. Variavel `REACT_APP_SUPABASE_URL` no provedor de hospedagem.
5. Variavel `REACT_APP_SUPABASE_ANON_KEY` no provedor de hospedagem.
6. Chave publicada no frontend apenas; nunca adicionar `service_role`.
7. Site URL e Redirect URLs do Supabase apontando para o dominio definitivo.
8. Se usar dominio local temporario, adicionar a URL em Redirect URLs.
9. Build de producao:

```bash
npm run build
```

Publique o conteudo da pasta `build/`. Como o aplicativo usa Create React App
com rotas em uma unica pagina, configure o servidor de arquivos estaticos para
encaminhar rotas desconhecidas ao `index.html`. Esta etapa de configuracao nao
faz merge nem deploy automaticamente.

### Checklist final

- sem chave secreta no frontend;
- `.env.local` ignorado pelo Git;
- `.env.example` sem credenciais reais;
- Supabase apontando para o projeto correto;
- RLS ativa e testada com dois usuarios;
- confirmacao de e-mail testada;
- migração opcional testada antes da remocao do legado;
- suite e build executadas.

## Roadmap

- [x] Estrutura base e navegacao.
- [x] Layout desktop e mobile.
- [x] Redux Toolkit.
- [x] Modelos e regras de calculo.
- [x] Cadastro, edicao, exclusao, arquivamento e reativacao.
- [x] Calendario com historico e datas futuras bloqueadas.
- [x] Conclusoes historicas antes do `createdAt`.
- [x] Sequencias e metricas.
- [x] Pesquisa, filtros e ordenacao.
- [x] Supabase Auth.
- [x] Persistencia de habitos e dados relacionados no Supabase.
- [x] Carga paginada e limpeza por usuario.
- [x] Migracao confirmada do `localStorage`.
- [x] Testes de autenticacao, API, UI e migracao.
- [x] Responsividade.

## Design

O prototipo contempla desktop e mobile do dashboard.

[Abrir prototipo no Figma](https://www.figma.com/design/mDAsrUjGzbVQjSej4WAb1R)

## Licenca

Licenca ainda a ser definida.
