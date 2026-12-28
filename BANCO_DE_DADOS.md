# Banco de dados - Habit Tracker

Este documento descreve como criar o banco no Supabase para substituir a persistencia atual em `localStorage` pela persistencia no servidor.

O projeto atual possui React, TypeScript e Redux Toolkit. Ele ainda nao possui backend proprio. O Supabase fornecera o PostgreSQL, autenticacao, API REST gerada e painel administrativo. Este documento define:

- o esquema de banco;
- as regras de integridade;
- os dados iniciais;
- os passos de instalacao;
- a migracao dos dados de `localStorage`;
- o modelo de integracao sugerido para uma API futura.

## 1. Tecnologia recomendada

Use um projeto Supabase com PostgreSQL.

O Supabase foi escolhido por oferecer:

- PostgreSQL gerenciado;
- autenticacao com usuarios em `auth.users`;
- API REST e cliente JavaScript;
- politicas Row Level Security;
- armazenamento de arquivos para uso futuro;
- backups e painel de administracao.

Para desenvolvimento local no Windows, utilize uma das opcoes:

1. Criar o projeto diretamente no Supabase Dashboard.
2. Usar o Supabase CLI com Docker Desktop para desenvolvimento local.

Nao use o banco para guardar o estado completo do Redux como um unico JSON. Os dados devem ser normalizados nas tabelas abaixo.

## 2. Estrutura do banco

### Entidades

| Entidade | Responsabilidade |
| --- | --- |
| `profiles` | Nome exibido no dashboard |
| `habits` | Habitos cadastrados |
| `habit_weekdays` | Dias previstos de cada habito |
| `habit_completions` | Conclusoes por habito e por data |
| `notifications` | Historico de notificacoes |
| `preference_settings` | Pesquisa, filtro e ordenacao da interface |

O Supabase usa a tabela `auth.users` para autenticacao. Os dados do aplicativo devem usar `auth.users.id` como chave estrangeira em `user_id`. Nao crie uma tabela publica `users` duplicada.

### Script de criacao

Execute o SQL abaixo em uma nova base PostgreSQL.

```sql
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE profiles (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT profiles_name_not_blank CHECK (BTRIM(name) <> '')
);

CREATE TABLE habits (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    color VARCHAR(7) NOT NULL,
    status VARCHAR(8) NOT NULL DEFAULT 'active',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    archived_at TIMESTAMPTZ,
    CONSTRAINT habits_name_not_blank CHECK (BTRIM(name) <> ''),
    CONSTRAINT habits_status_check CHECK (status IN ('active', 'archived')),
    CONSTRAINT habits_color_hex_check
        CHECK (color ~ '^#[0-9A-Fa-f]{6}$'),
    CONSTRAINT habits_archived_at_check
        CHECK (
            (status = 'archived' AND archived_at IS NOT NULL)
            OR
            (status = 'active' AND archived_at IS NULL)
        )
);

CREATE TABLE habit_weekdays (
    habit_id UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    weekday VARCHAR(9) NOT NULL,
    PRIMARY KEY (habit_id, weekday),
    CONSTRAINT habit_weekdays_valid_check CHECK (
        weekday IN (
            'monday',
            'tuesday',
            'wednesday',
            'thursday',
            'friday',
            'saturday',
            'sunday'
        )
    )
);

CREATE TABLE habit_completions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    habit_id UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    completion_date DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE (habit_id, completion_date)
);

CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    habit_id UUID NOT NULL REFERENCES habits(id) ON DELETE CASCADE,
    habit_name VARCHAR(100) NOT NULL,
    type VARCHAR(20) NOT NULL DEFAULT 'completion',
    completion_date DATE NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    read BOOLEAN NOT NULL DEFAULT FALSE,
    CONSTRAINT notifications_type_check CHECK (type = 'completion')
);

CREATE TABLE preference_settings (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    search_query TEXT NOT NULL DEFAULT '',
    habit_filter VARCHAR(20) NOT NULL DEFAULT 'active',
    habit_sort VARCHAR(20) NOT NULL DEFAULT 'createdAt',
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT preference_filter_check CHECK (
        habit_filter IN ('active', 'completed-today', 'pending-today', 'archived')
    ),
    CONSTRAINT preference_sort_check CHECK (
        habit_sort IN ('name', 'createdAt', 'streak')
    )
);
```

### Relacionamentos

```text
auth.users 1 ---- 1 profiles
auth.users 1 ---- N habits
habits 1 ---- N habit_weekdays
habits 1 ---- N habit_completions
auth.users 1 ---- N notifications
habits 1 ---- N notifications
auth.users 1 ---- 1 preference_settings
```

Ao excluir um habito:

- seus dias em `habit_weekdays` sao excluidos;
- suas conclusoes em `habit_completions` sao excluidas;
- suas notificacoes em `notifications` sao excluidas.

Esta correspondencia usa `ON DELETE CASCADE`, reproduzindo o `extraReducer` atual de Redux.

### Permissoes e Row Level Security

Ative RLS em todas as tabelas publicas. As politicas abaixo permitem que um usuario acesse somente seus proprios registros.

```sql
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE habits ENABLE ROW LEVEL SECURITY;
ALTER TABLE habit_weekdays ENABLE ROW LEVEL SECURITY;
ALTER TABLE habit_completions ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE preference_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE
ON profiles, habits, habit_weekdays, habit_completions,
   notifications, preference_settings
TO authenticated;

CREATE POLICY "profiles_owner"
ON profiles FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "habits_owner"
ON habits FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "habit_weekdays_owner"
ON habit_weekdays FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM habits
        WHERE habits.id = habit_weekdays.habit_id
          AND habits.user_id = auth.uid()
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM habits
        WHERE habits.id = habit_weekdays.habit_id
          AND habits.user_id = auth.uid()
    )
);

CREATE POLICY "habit_completions_owner"
ON habit_completions FOR ALL
TO authenticated
USING (
    EXISTS (
        SELECT 1
        FROM habits
        WHERE habits.id = habit_completions.habit_id
          AND habits.user_id = auth.uid()
    )
)
WITH CHECK (
    EXISTS (
        SELECT 1
        FROM habits
        WHERE habits.id = habit_completions.habit_id
          AND habits.user_id = auth.uid()
    )
);

CREATE POLICY "notifications_owner"
ON notifications FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "preference_settings_owner"
ON preference_settings FOR ALL
TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());
```

Opcionalmente, crie perfil e preferencias automaticamente quando o usuario confirma o cadastro:

```sql
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
    INSERT INTO public.profiles (user_id, name)
    VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', 'Rafael'));

    INSERT INTO public.preference_settings (user_id)
    VALUES (NEW.id);

    RETURN NEW;
END;
$$;

CREATE TRIGGER on_auth_user_created
AFTER INSERT ON auth.users
FOR EACH ROW
EXECUTE FUNCTION public.handle_new_user();
```

## 3. Indices

Crie os indices abaixo para consultas do dashboard:

```sql
CREATE INDEX habits_user_status_idx
    ON habits(user_id, status);

CREATE INDEX habits_user_created_at_idx
    ON habits(user_id, created_at);

CREATE INDEX habit_completions_habit_date_idx
    ON habit_completions(habit_id, completion_date);

CREATE INDEX habit_completions_date_idx
    ON habit_completions(completion_date);

CREATE INDEX notifications_user_created_at_idx
    ON notifications(user_id, created_at DESC);

CREATE INDEX notifications_user_unread_idx
    ON notifications(user_id, read)
    WHERE read = FALSE;
```

## 4. Regras de negocio

### Datas

- Habitualmente, use `TIMESTAMPTZ` para timestamps.
- Use `DATE` para conclusoes e datas de previsao.
- Formate datas de conclusao como `YYYY-MM-DD`.
- Armazene o texto de horario em UTC; para informacoes exibidas ao usuario, converta no frontend.

### Conclusoes

- Uma conclusao deve ser unica por `(habit_id, completion_date)`.
- Nao permita conclusoes em datas anteriores a `habits.created_at::DATE`.
- Quando a aplicacao for implementada, a API deve validar que o dia da semana esta em `habit_weekdays`.
- Arquivar um habito nao apaga suas conclusoes.
- Excluir um habito apaga suas conclusoes e dias configurados.

A primeira validacao pode ser feita no endpoint de conclusoes e reforcada por gatilhos no banco.

### Frequencia

Um habito conta no dia somente quando:

1. a data nao e anterior ao dia de criacao;
2. o dia da semana existe em `habit_weekdays`;
3. para o dashboard atual, o habito esta ativo.

Datas historicas podem continuar considerando conclusoes de habitos arquivados.

### Sequencias

As sequencias devem ser calculadas no backend ou no frontend a partir de:

- o dia de criacao do habito;
- os dias em `habit_weekdays`;
- os registros em `habit_completions`.

Os dias fora da frequencia nao quebram a sequencia.

## 5. Dados demonstrativos

1. No Supabase Dashboard, abra **Authentication > Users**.
2. Crie o usuario demonstrativo por e-mail e senha.
3. Copie o `UUID` do usuario criado.
4. Substitua `SEU_USER_UUID` por esse valor em todo o script abaixo.
5. Execute o script no SQL Editor.

O seed cria os cinco habitos definidos em `src/store/demoData.ts`.

```sql
INSERT INTO profiles (user_id, name)
VALUES (
    'SEU_USER_UUID',
    'Rafael'
) 
ON CONFLICT (user_id) DO UPDATE
SET name = EXCLUDED.name,
    updated_at = CURRENT_TIMESTAMP;

INSERT INTO preference_settings (user_id)
VALUES (
    'SEU_USER_UUID'
) 
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO habits (
    id,
    user_id,
    name,
    description,
    color,
    status,
    created_at
) VALUES
(
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
    'SEU_USER_UUID',
    'Correr 2 km',
    NULL,
    '#6C63FF',
    'active',
    '2025-01-01T00:00:00Z'
),
(
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2',
    'SEU_USER_UUID',
    'Estudar italiano',
    NULL,
    '#FF8A65',
    'active',
    '2025-01-01T00:00:00Z'
),
(
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3',
    'SEU_USER_UUID',
    'Ler 20 paginas',
    NULL,
    '#4CAF50',
    'active',
    '2025-01-01T00:00:00Z'
),
(
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4',
    'SEU_USER_UUID',
    'Comer legumes',
    NULL,
    '#F4B942',
    'active',
    '2025-01-01T00:00:00Z'
),
(
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5',
    'SEU_USER_UUID',
    'Ir a academia',
    NULL,
    '#42A5F5',
    'active',
    '2025-01-01T00:00:00Z'
);

INSERT INTO habit_weekdays (habit_id, weekday) VALUES
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'monday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'wednesday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1', 'friday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'monday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'tuesday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'wednesday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'thursday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'friday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'saturday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa2', 'sunday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', 'monday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', 'tuesday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', 'wednesday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', 'thursday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa3', 'friday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', 'monday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', 'tuesday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', 'wednesday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', 'thursday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', 'friday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', 'saturday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa4', 'sunday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', 'tuesday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', 'thursday'),
('aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa5', 'saturday');
```

## 6. Criacao no Supabase

### Opcao A: projeto na nuvem

1. Crie uma conta em <https://supabase.com>.
2. Clique em **New project**.
3. Defina o nome `Habit Tracker`, a senha do banco e a regiao mais proxima.
4. Aguarde a criacao do projeto.
5. Abra **SQL Editor**.
6. Execute, nesta ordem:
   - script de criacao das tabelas;
   - script de indices;
   - script de RLS;
   - trigger de novo usuario;
   - seed de dados demonstrativos.

Em **Project Settings > API**, copie:

- `Project URL`;
- `Publishable key` ou a chave `anon` publicada pelo projeto.

Essas duas informacoes podem ser usadas no frontend React. Nunca coloque no frontend a senha do banco, a chave `service_role` ou chaves privadas.

### Opcao B: ambiente local

Requisitos:

- Node.js em versao LTS;
- Docker Desktop em execucao;
- Supabase CLI.

Instale e inicialize:

```powershell
npm install --save-dev supabase
npx supabase init
npx supabase start
```

O ultimo comando informa a URL local, a chave local e a porta do Studio. Use a URL e a chave do ambiente local no arquivo `.env.local`.

Para conectar o projeto local a um projeto remoto:

```powershell
npx supabase login
npx supabase link --project-ref SEU_PROJECT_REF
npx supabase db push
```

O `Project Ref` esta em **Project Settings > General**.

## 7. Organizacao dos scripts

Organize o banco em migrations locais para reproducao:

```text
supabase/
├── migrations/
│   └── 20260101000000_create_habit_tracker.sql
├── seed.sql
└── config.toml
```

Cada alteracao de schema deve gerar uma nova migration. Depois de criar o arquivo:

```powershell
npx supabase db push
```

Para importar o banco local em outro ambiente:

```powershell
npx supabase db reset
```

## 8. Variaveis de ambiente

Instale o cliente Supabase no projeto React:

```powershell
npm install @supabase/supabase-js
```

Crie um arquivo `.env.local` na raiz do projeto React:

```dotenv
REACT_APP_SUPABASE_URL=https://SEU_PROJECT_REF.supabase.co
REACT_APP_SUPABASE_ANON_KEY=SUA_CHAVE_PUBLICA
```

Em Supabase local, use os valores mostrados por `npx supabase start`.

No cliente React:

```ts
import { createClient } from '@supabase/supabase-js'

export const supabase = createClient(
  process.env.REACT_APP_SUPABASE_URL!,
  process.env.REACT_APP_SUPABASE_ANON_KEY!
)
```

Adicione `.env.local` ao `.gitignore`. Reinicie `npm start` apos alterar variaveis.

## 9. Migração dos dados do `localStorage`

A chave atual persistida pelo projeto e:

```text
habit-tracker:redux-state:v1
```

O objeto atual possui estas colecoes:

```text
habits
completions
filters
notifications
profile
```

Para migrar:

1. Leia o JSON com `window.localStorage.getItem(...)`.
2. Valide o formato usando a funcao atual de persistencia.
3. Crie ou selecione o `user_id` correspondente.
4. Migre `profile` para `profiles`.
5. Migre `filters` para `preference_settings`.
6. Migre cada item de `habits` para `habits`.
7. Migre `daysOfWeek` para varias linhas em `habit_weekdays`.
8. Migre `completions` para `habit_completions`.
9. Migre `notifications.items` para `notifications`.
10. Garanta que duplicatas sejam removidas por `(habit_id, completion_date)`.
11. Execute a migracao em uma transacao.
12. Valide a quantidade de registros migrados.
13. Remova a chave do `localStorage` apenas apos o sucesso.

Nao migre `notifications.readIds` separadamente: o estado atual ja replica a leitura em `notifications.read`; use `read` como fonte oficial.

### Mapeamento dos identificadores

Os IDs existentes sao strings, mas o PostgreSQL pode usar UUID. Como alguns IDs demonstrativos nao sao UUID, o processo de migracao deve decidir:

- converter os IDs validos para UUID;
- gerar UUIDs novos para IDs invalidos;
- criar uma tabela temporaria ou campo de mapeamento antigo para novo.

O nome da tabela temporaria pode ser `legacy_id_map`.

## 10. API sugerida

Com Supabase, o frontend pode consultar diretamente as tabelas pela API REST gerada pelo cliente JavaScript. RLS deve limitar os resultados ao usuario autenticado.

Exemplos:

```ts
const { data: habits, error } = await supabase
  .from('habits')
  .select('*')
  .order('created_at', { ascending: false })

const { error: completionError } = await supabase
  .from('habit_completions')
  .insert({
    habit_id: 'UUID_DO_HABITO',
    completion_date: '2026-12-28'
  })

const { error: deleteError } = await supabase
  .from('habits')
  .delete()
  .eq('id', 'UUID_DO_HABITO')
```

Para criar um habito e seus dias em uma unica operacao, use uma RPC PostgreSQL ou uma Edge Function. Nao envie `user_id` manualmente: use `auth.uid()` no banco ou obtenha o usuario autenticado no cliente.

Exemplo de RPC futura:

```sql
CREATE OR REPLACE FUNCTION public.create_habit(
    p_name TEXT,
    p_description TEXT,
    p_color TEXT,
    p_days TEXT[]
)
RETURNS UUID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
    v_habit_id UUID;
BEGIN
    INSERT INTO public.habits (
        user_id,
        name,
        description,
        color
    ) VALUES (
        auth.uid(),
        p_name,
        p_description,
        p_color
    )
    RETURNING id INTO v_habit_id;

    INSERT INTO public.habit_weekdays (habit_id, weekday)
    SELECT v_habit_id, unnest(p_days);

    RETURN v_habit_id;
END;
$$;
```

## 11. Integracao com Redux

A integracao recomendada e substituir a persistencia direta no `localStorage` por consultas ao Supabase e manter um estado local no Redux somente para a interface.

As responsabilidades devem ficar assim:

- Redux: estado imediato da interface;
- banco PostgreSQL do Supabase: fonte persistente da verdade;
- autenticacao e RLS: isolamento entre usuarios;
- Edge Functions ou RPC: validacoes mais complexas;
- React: exibicao e envio de acoes.

Nao persista o estado completo do Redux no banco. Sincronize apenas:

- habitos;
- dias da semana;
- conclusoes;
- notificacoes;
- perfil;
- preferencias.

## 12. Seguranca

Antes de disponibilizar o banco:

- habilite RLS em todas as tabelas publicas;
- nao use a chave `service_role` no frontend;
- use apenas a chave publica `anon` ou Publishable no React;
- implemente autenticacao pelo Supabase Auth;
- derive `user_id` de `auth.uid()` no banco;
- mantenha apenas o minimo necessario de dados pessoais;
- habilite confirmacao de e-mail e provedores somente quando necessario;
- configure URLs permitidas em **Authentication > URL Configuration**;
- use HTTPS, fornecido pelo Supabase;
- valide tamanho e formato dos campos;
- revise as politicas periodicamente no Supabase Dashboard;
- use Edge Functions ou RPC para operacoes que exigem validacao composta.

## 13. Backup e restauracao

No plano Supabase contratado, configure backups no Dashboard em **Project Settings > Database**.

Para exportar o schema e os dados usando o CLI:

```powershell
npx supabase db dump --data-only -f dados.sql
npx supabase db dump --schema-only -f schema.sql
```

Para restaurar em outro projeto:

```powershell
npx supabase db push
psql "CONNECTION_STRING" -f dados.sql
```

Substitua `CONNECTION_STRING` pela string fornecida pelo Supabase em **Project Settings > Database**. Mantenha essa string fora do controle de versao.

Guarde migrations em `supabase/migrations` e teste os backups em uma base separada.

## 14. Validacao apos a criacao

Execute estas consultas:

```sql
SELECT COUNT(*) AS profiles_count FROM profiles;
SELECT COUNT(*) AS habits_count FROM habits;
SELECT COUNT(*) AS weekdays_count FROM habit_weekdays;
SELECT COUNT(*) AS completions_count FROM habit_completions;
SELECT COUNT(*) AS notifications_count FROM notifications;
```

Com o seed demonstrativo, o resultado esperado deve ser:

- 1 perfil;
- 5 habitos;
- 25 linhas de dias da semana;
- nenhuma conclusao;
- nenhuma notificacao.

Teste tambem:

```sql
-- Deve falhar por violar o status permitido
INSERT INTO habits (
    user_id,
    name,
    color,
    status
) VALUES (
    'SEU_USER_UUID',
    'Teste invalido',
    '#FFFFFF',
    'deleted'
);

-- Deve falhar por duplicar uma conclusao
INSERT INTO habit_completions (
    habit_id,
    completion_date
) VALUES (
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
    '2025-01-03'
);

INSERT INTO habit_completions (
    habit_id,
    completion_date
) VALUES (
    'aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaa1',
    '2025-01-03'
);
```
