# Habit Tracker

Aplicação web para cadastro e acompanhamento de hábitos. O usuário pode definir a frequência semanal de cada hábito, registrar conclusões por data e acompanhar indicadores de progresso no dashboard.

O projeto está em desenvolvimento ativo e já conta com uma interface funcional, estado global, persistência local e regras de cálculo para métricas e sequências.

## Visão geral

O dashboard permite consultar hábitos ativos e arquivados, navegar pelo calendário, selecionar datas anteriores e registrar ou remover conclusões. Os dados permanecem disponíveis entre sessões por meio do `localStorage`.

## Funcionalidades implementadas

### Gestão de hábitos

- Cadastro de hábitos com nome, descrição, cor e dias da semana.
- Frequência semanal com seleção individual de dias.
- Edição dos dados de um hábito.
- Exclusão permanente de hábitos e suas conclusões.
- Arquivamento e reativação de hábitos.
- Paginação da lista, com cinco hábitos por página.
- Pesquisa de hábitos por nome.
- Filtros por ativos, concluídos hoje, pendentes hoje e arquivados.
- Ordenação por data de criação, nome ou sequência atual.
- Dados demonstrativos iniciais para apresentar o dashboard.

### Conclusões e histórico

- Marcação e desmarcação de conclusões por dia.
- Navegação entre meses no calendário.
- Seleção de uma data para visualizar os hábitos daquele dia.
- Visualização dos hábitos previstos em datas passadas.
- Cálculo das conclusões considerando a data de criação e a frequência do hábito.
- Correção de conclusões ao trocar de mês ou consultar datas históricas.

### Métricas e dashboard

- Percentual de conclusão do dia atual.
- Média diária de conclusão da semana.
- Percentual da semana atual.
- Percentual da semana anterior.
- Frequência semanal em gráfico de barras.
- Sequência atual de cada hábito.
- Melhor sequência histórica de cada hábito.
- Destaque dos três melhores hábitos ativos no bloco de sequência.
- Identificação visual das conclusões no calendário.

### Persistência e experiência

- Notificações locais para hábitos pendentes no dia e conclusões registradas.
- Contador de itens não lidos e opção para marcar todas como lidas.
- Configuração do nome do usuário no menu superior.
- Estado salvo automaticamente no `localStorage`.
- Validação dos dados carregados do armazenamento local.
- Interface responsiva baseada no layout desktop e mobile.
- Controles acessíveis com rótulos, estados de seleção e fechamento de diálogos por `Escape`.

## Tecnologias

| Camada | Tecnologia |
| --- | --- |
| Interface | React 18 |
| Linguagem | TypeScript |
| Estado global | Redux Toolkit |
| Integração React + Redux | React Redux |
| Estilos | styled-components |
| Ícones | Lucide React |
| Inicialização | Create React App |
| Testes | Jest + React Testing Library |
| Persistência | localStorage |

## Como executar

### Pré-requisitos

- Node.js em versão LTS
- npm

### Instalação e execução

```bash
npm install
npm start
```

A aplicação será aberta em `http://localhost:3000`.

### Comandos disponíveis

```bash
# executar os testes
npm test

# gerar a build de produção
npm run build
```

## Estrutura do projeto

```text
src/
├── components/
│   ├── BotoesMenuUser/
│   ├── Dashboard/
│   │   ├── Calendario/
│   │   ├── Conclusao/
│   │   ├── FrequenciaSemanal/
│   │   ├── Saudacao/
│   │   ├── SequenciaHabitos/
│   │   └── TodosHabitos/
│   ├── HabitForm/
│   └── IconesMenu/
├── container/
│   ├── BarraLateral/
│   └── MenuSup/
├── models/
├── pages/
│   └── Dashboard/
├── store/
│   ├── slices/
│   ├── dashboardMetrics.ts
│   ├── persistence.ts
│   ├── streaks.ts
│   └── demoData.ts
├── styles/
├── App.tsx
└── index.tsx
```

Os componentes usam a convenção de pasta própria com `index.tsx` e `styles.ts`. As áreas maiores da interface ficam em `container/` e `pages/`, enquanto componentes reutilizáveis ficam em `components/`.

## Arquitetura de estado

O Redux Toolkit mantém os dados em seis partes:

| Estado | Responsabilidade |
| --- | --- |
| `habits` | Hábitos cadastrados, edição, arquivamento e exclusão |
| `completions` | Conclusões associadas a um hábito e a uma data |
| `filters` | Pesquisa, filtro selecionado e ordenação visual dos hábitos |
| `notifications` | Histórico de conclusões e estado de leitura das notificações |
| `profile` | Nome configurado pelo usuário |

Store tipada:

- `useAppDispatch` fornece dispatch com tipagem.
- `useAppSelector` permite selecionar dados tipados do estado.

Ao excluir um hábito, suas conclusões são removidas automaticamente por meio de um `extraReducer`.

## Modelos principais

```ts
type Weekday =
  | 'monday'
  | 'tuesday'
  | 'wednesday'
  | 'thursday'
  | 'friday'
  | 'saturday'
  | 'sunday'

interface Habit {
  id: string
  name: string
  description?: string
  color: string
  daysOfWeek: Weekday[]
  createdAt: string
  status: 'active' | 'archived'
}

interface HabitCompletion {
  id: string
  habitId: string
  date: string
}
```

## Regras de cálculo

### Frequência

Um hábito só conta como previsto em uma data quando:

- a data não é anterior à criação do hábito;
- o dia da semana está incluído em `daysOfWeek`;
- o hábito está ativo, exceto em consultas históricas que precisam considerar arquivamentos e conclusões anteriores.

### Conclusão diária

O percentual diário é calculado por:

```text
hábitos concluídos / hábitos previstos no dia
```

Ao consultar uma data passada no calendário, hábitos ativos previstos naquele
dia da semana continuam visíveis mesmo quando a data é anterior ao `createdAt`
do hábito. Dias anteriores à criação não contam como falha enquanto estiverem
sem marcação. Ao registrar uma conclusão nessa data, ela passa a contar como
prevista e concluída nas métricas e sequências. Datas futuras não podem ser
selecionadas para marcar conclusões.

### Sequência atual

Os dias fora da frequência são ignorados. Quando o dia atual é previsto e ainda não foi concluído, ele não quebra a sequência anterior. A sequência termina no primeiro dia previsto sem conclusão.

### Melhor sequência

A melhor sequência percorre todos os dias previstos desde a criação do hábito até a data de referência e mantém o maior bloco consecutivo concluído.

## Persistência

O estado persistido utiliza a chave:

```text
habit-tracker:redux-state:v1
```

O módulo `persistence.ts` valida o formato dos dados lidos. Caso o JSON ou o formato interno seja inválido, uma exceção é lançada com uma mensagem específica em português.

Para criar o banco no Supabase, consulte [BANCO_DE_DADOS.md](BANCO_DE_DADOS.md). O documento inclui o esquema SQL, Auth, RLS, dados demonstrativos, migracao do `localStorage`, integracao com React e os passos de instalacao no Windows.

## Testes

Há testes unitários e de componentes cobrindo:

- cálculo de sequência atual e melhor sequência;
- métricas diárias, semanais e do calendário;
- persistência e validação do estado;
- pesquisa, filtros e ordenação dos hábitos;
- notificações e estado de leitura;
- atualização do nome do perfil;
- navegação e seleção no calendário;
- listagem, arquivamento, paginação e conclusões dos hábitos.

Para executar:

```bash
npm test
```

## Roadmap

- [x] Estrutura base e navegação.
- [x] Layout do dashboard.
- [x] Store Redux Toolkit.
- [x] Redux persistido no `localStorage`.
- [x] Cadastro de hábitos.
- [x] Frequência semanal.
- [x] Edição, exclusão, arquivamento e reativação.
- [x] Marcação de conclusões.
- [x] Calendário com navegação e histórico.
- [x] Sequência atual e melhor sequência.
- [x] Percentuais diário e semanal.
- [x] Frequência semanal em gráfico.
- [x] Paginação da lista de hábitos.
- [x] Pesquisa e filtros de hábitos.
- [x] Ordenação por nome, data de criação e sequência.
- [x] Notificações no menu superior.
- [x] Configuração do nome do usuário.
- [x] Responsividade completa em todos os tamanhos.
- [ ] Integração com API ou banco de dados.
- [ ] Sistema de usuário e autenticação.

## Design

O protótipo contempla versões desktop e mobile do dashboard, com barra lateral, calendário, lista de hábitos, sequência, frequência semanal e conclusão.

[Abrir protótipo no Figma](https://www.figma.com/design/mDAsrUjGzbVQjSej4WAb1R)

## Licença

Licença ainda a ser definida. Sugestão para uso aberto: MIT.
