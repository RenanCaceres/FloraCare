# 🌿 FloraCare — Gestor Botânico, Diagnóstico IA e Regas para Home Server

Aplicativo completo (**Expo React Native gerando APK instalável** + **Home Server Node.js/SQLite com Docker**) feito para **2 ou mais celulares compartilharem o mesmo banco de dados no servidor doméstico**, sem depender de assinatura mensal nem do Expo Go.

---

## ✨ Funcionalidades Principais

- **Base Botânica Estruturada em SQLite (`server/src/db/seed`)**:
  - **30+ espécies populares no Brasil** com guia completo de rega (padrão, verão e inverno), luz, substrato, umidade, temperatura, adubação, poda, mudas e toxicidade para cães/gatos.
  - **20 doenças, pragas e condições de risco de morte** (podridão radicular, podridão bacteriana, desidratação severa, cochonilhas, pulgões, ácaro-rajado, oídio, ferrugem, mancha foliar, deficiência nutricional, queimadura por adubo/sol, etc.) com **plano de resgate passo a passo**, tratamentos orgânicos/caseiros e alerta de adubação.
  - **Matriz estruturada de 28 sintomas visuais** com pesos diagnósticos que funciona **até offline / sem nenhuma chave de API**.
  - **12 adubos estruturados** (NPK 10-10-10, 4-14-8, 20-5-5, Húmus, Bokashi, Torta de Mamona + Farinha de Osso, Orquídeas, Cactos/Suculentas, Quelato de Ferro, Biofertilizante, Vitamina B1, Esterco Curtido) com dosagem e alertas.
- **Motor Multi-API Gratuito + Visão por IA**:
  - **Pl@ntNet API v2** (*grátis até 500 identificações/dia* — identificação de **espécies** + detecção visual de **doenças** `/v2/diseases/identify`).
  - **iNaturalist API v1** (*100% grátis, sem chave* — nomes populares em **PT-BR**, taxonomia e fotos).
  - **GBIF API v1** (*100% grátis, sem chave* — validação científica de família/gênero/espécie).
  - **Perenual API v2** (*camada grátis* — guias de rega/luz e base de pragas/doenças).
  - **Trefle API** (*opcional grátis* — metadados botânicos complementares).
  - **Google Gemini** (*camada gratuita via Google AI Studio*) ou **OpenAI** — cruza a foto + evidências das APIs botânicas e da base local para diagnosticar **se a planta está morrendo**, **qual doença/praga ela tem**, **plano de salvamento** e **qual adubo usar**.
  - Espécies novas descobertas pelas APIs são automaticamente salvas na base SQLite local!
- **Cômodos e Plantas Sincronizados nos 2 Celulares**:
  - Crie cômodos (*Sala, Varanda, Cozinha, Quarto...*) com perfil de luz e umidade e organize suas plantas dentro deles.
  - Controle de rega de **X em X dias** (ex: 4 em 4 dias): clique em **Reguei ✓** em qualquer um dos dois celulares para reiniciar a contagem automaticamente e registrar **quem regou e quando**.
- **Notificações Push Nativas**:
  - **Lembretes Locais nativos** sincronizados automaticamente no Android/iOS (funcionam no dia 1 assim que instalar o APK!).
  - **Agendador Push no Home Server (`node-cron` + Expo Push Service)** que envia alerta nativo para todos os celulares registrados quando houver plantas vencidas ou no dia da rega.

---

## 🔒 Segurança para GitHub (`.env` e Segredos)

O `.gitignore` na raiz protege automaticamente:
- Todos os arquivos `.env` e `.env.*` (apenas `.env.example` sobe para o Git!)
- `google-services.json`, `GoogleService-Info.plist`, keystores (`*.jks`, `*.keystore`, `*.p12`)
- Banco de dados (`data/`, `*.db`, `*.db-wal`) e fotos enviadas (`uploads/`)
- Arquivos compilados (`*.apk`, `*.aab`, `dist/`, `node_modules/`)

> **Regra de ouro:** todas as chaves de API (`GEMINI_API_KEY`, `PLANTNET_API_KEY`, `PERENUAL_API_KEY`, etc.) ficam **exclusivamente no `server/.env`** do seu servidor doméstico — nunca no código do APK!

---

## 🚀 1. Subindo o Home Server (Servidor + Banco SQLite)

### Passo 1 — Crie o `server/.env`
```bash
cp server/.env.example server/.env
```
Edite `server/.env` e preencha as chaves gratuitas que desejar:

| Variável | Custo | Onde obter |
| :--- | :--- | :--- |
| `GEMINI_API_KEY` | **Grátis** (camada free) | [Google AI Studio](https://aistudio.google.com/apikey) |
| `PLANTNET_API_KEY` | **Grátis** (500/dia) | [my.plantnet.org](https://my.plantnet.org/) |
| `PERENUAL_API_KEY` | **Grátis** (camada free) | [perenual.com/docs/api](https://perenual.com/docs/api) |
| `TREFLE_API_KEY` | **Grátis** (opcional) | [trefle.io](https://trefle.io/) |
| `APP_ACCESS_PIN` | Opcional | Crie qualquer PIN se quiser exigir senha nos celulares |

*(iNaturalist, GBIF e a Base Botânica SQLite já funcionam sem nenhuma chave!)*

### Opção A — Rodar com Docker Compose (Recomendado para Home Server)
```bash
docker compose up -d --build
```
O banco SQLite e todas as fotos ficarão persistidos em `./data/`.
Teste se subiu acessando:
```bash
curl http://localhost:3333/api/health
```

### Opção B — Rodar com Node.js direto (Node 22+)
```bash
cd server
npm install
npm run build
npm start
```
Para desenvolvimento com recarregamento automático:
```bash
npm run dev
```

---

## 📱 2. Gerando o APK Instalável (Expo EAS — Sem Expo Go!)

### Passo 1 — Configure o `.env` do mobile (não vai pro Git)
```bash
cp mobile/.env.example mobile/.env
```
Coloque o IP local (ou endereço Tailscale / domínio) do seu Home Server em `EXPO_PUBLIC_API_URL` (ex: `http://192.168.1.50:3333`).
> 💡 Você também pode alterar o IP/URL e o PIN a qualquer momento direto na aba **Servidor** dentro do APK instalado!

### Passo 2 — Instale dependências e faça login no Expo EAS
```bash
cd mobile
npm install
npx eas-cli login
npx eas-cli project:init
```
Copie o `projectId` exibido e coloque em `EXPO_PUBLIC_EAS_PROJECT_ID` no seu `mobile/.env`.

### Passo 3 — (Opcional, para Push Remoto via Servidor no Android APK)
1. Crie um projeto gratuito no [Firebase Console](https://console.firebase.google.com/) com o Android package `com.floracare.app`.
2. Baixe o arquivo `google-services.json` e coloque em `mobile/google-services.json` *(já está no `.gitignore`!)*.
3. Suba a credencial FCM v1 no painel do Expo (`npx eas-cli credentials`).

*(Mesmo sem o passo 3, o APK já agenda notificações nativas locais no Android baseadas no ciclo de rega sincronizado do servidor!)*

### Passo 4 — Gerar o arquivo `.apk`
Na nuvem gratuita do EAS:
```bash
npm run build:apk
```
Ou localmente na sua máquina Linux (se tiver Android SDK instalado):
```bash
npx eas-cli build --platform android --profile preview --local
```
Ao finalizar, baixe o `.apk` gerado e instale nos **dois celulares**!

### Passo 5 — Configurar os 2 celulares
1. Abra o **FloraCare** em cada celular e vá na aba **Servidor**.
2. Confirme o endereço do seu Home Server (ex: `http://192.168.1.50:3333`).
3. Coloque o nome de cada aparelho (ex: `Celular do Renan` e `Celular 2`) para ver quem regou cada planta.
4. Escolha o horário do lembrete (ex: `8` para 08:00) e toque em **Salvar e Testar Conexão**.

---

## 🔌 Principais Endpoints da API

| Método | Rota | Descrição |
| :--- | :--- | :--- |
| `GET` | `/api/health` | Status do servidor, estatísticas do BD e provedores ativos |
| `GET` | `/api/dashboard` | Filas de rega (`overdue`, `due_today`, `tomorrow`, `upcoming`) + histórico |
| `GET/POST` | `/api/rooms` | Listar e criar cômodos |
| `GET/PUT/DELETE` | `/api/rooms/:id` | Detalhes, plantas do cômodo, editar e remover |
| `GET/POST` | `/api/plants` | Listar e adicionar plantas (suporta upload de foto) |
| `GET/PUT/DELETE` | `/api/plants/:id` | Ficha completa, histórico de regas e diagnósticos |
| `POST` | `/api/plants/:id/water` | **Check de rega** — reinicia a contagem de X em X dias e registra quem regou |
| `POST` | `/api/plants/:id/fertilize` | **Check de adubação** — reinicia ciclo de adubo |
| `POST` | `/api/botanical/identify` | Identificação multi-API + IA por foto e/ou nome |
| `POST` | `/api/botanical/diagnose` | Diagnóstico de saúde/morte/doenças/adubo por foto + sintomas estruturados |
| `GET` | `/api/catalog/species` | Base estruturada de espécies |
| `GET` | `/api/catalog/diseases` | Base estruturada de doenças, pragas e protocolos de resgate |
| `GET` | `/api/catalog/symptoms` | Lista estruturada de sintomas visuais |
| `GET` | `/api/catalog/fertilizers` | Base estruturada de adubos (NPK e orgânicos) |
| `POST` | `/api/devices/register` | Registra Expo Push Token e preferências de horário de cada celular |
| `POST` | `/api/devices/test-push` | Envia notificação push de teste para os celulares conectados |

---

## 📁 Estrutura do Repositório

```text
appPlantas/
├── .gitignore
├── README.md
├── docker-compose.yml
├── server/                 # Home Server Node.js + TypeScript + SQLite
│   ├── .env.example
│   ├── Dockerfile
│   └── src/
│       ├── config/         # Validação segura do .env (Zod)
│       ├── db/             # Schema SQLite + Base Botânica Estruturada (seed)
│       ├── middleware/     # PIN opcional + Upload de imagens
│       ├── routes/         # REST API completa
│       └── services/       # Motor Multi-API/IA, Ciclo de Rega e Push Scheduler
└── mobile/                 # App Expo React Native (APK instalável via EAS)
    ├── .env.example
    ├── app.config.js
    ├── eas.json
    ├── app/                # Telas (Expo Router: Regas, Cômodos, Scanner, Base, Servidor)
    └── src/                # API client, contexto, tema, notificações e componentes
```
