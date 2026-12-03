# ⚖️ Rayana Costa Advocacia & Consultoria Jurídica

> Site institucional e painel administrativo da **Dra. Rayana Costa** (OAB/MG 192.542), especialista em **Execução Penal e Advocacia Criminal**.

**Versão 2.** A primeira versão foi construída com Supabase e conteúdo fixo no código. A versão 2 migra para PostgreSQL com Prisma, armazena as imagens em object storage e transforma o painel em um gerenciador de conteúdo: leads, projetos sociais, cursos e dados de contato passam a ser editados sem alterar código.

---

## 📌 Módulos

### Site
- **Início (`/`):** apresentação, áreas de atuação, métricas e perguntas frequentes.
- **Projetos Sociais (`/projetos-sociais`):** iniciativas no sistema prisional, com página própria para cada projeto e galeria em mosaico.
- **Cursos (`/cursos`):** materiais, cursos e mentorias, com links de compra ou inscrição.
- **Contato (`/contato`):** formulário de atendimento integrado ao WhatsApp.
- **Política de Privacidade (`/politica-de-privacidade`)**

### Painel administrativo (`/admin`)
- **Leads:** contatos recebidos pelo formulário, com status de atendimento e anotações internas.
- **Projetos:** criação, edição, publicação e galeria de fotos.
- **Cursos:** criação, edição, ordenação, capa opcional e publicação.
- **Contato:** WhatsApp, e-mail, redes sociais e horário exibidos no site.

Imagens enviadas pelo painel são redimensionadas, convertidas para WebP e têm os metadados removidos antes do armazenamento.

---

## 🛠️ Tecnologias

- **[Next.js](https://nextjs.org/)** (App Router) e **TypeScript**
- **[Tailwind CSS](https://tailwindcss.com/)**
- **PostgreSQL** com **[Prisma](https://www.prisma.io/)** (schema e migrações versionados em `prisma/`)
- **Object storage compatível com S3** para as imagens
- **[sharp](https://sharp.pixelplumbing.com/)** para o tratamento das imagens

---

## 💻 Rodando localmente

Requisitos: Node.js 24 e Docker.

1. Copie `.env.example` para `.env.local` e preencha as variáveis.
2. Suba o banco de desenvolvimento:
   ```bash
   docker compose -f docker-compose.dev.yml up -d
   ```
3. Instale as dependências, aplique as migrações e carregue o conteúdo inicial:
   ```bash
   npm install
   npx prisma migrate dev
   npx prisma db seed
   ```
4. Inicie o servidor:
   ```bash
   npm run dev
   ```

---

## 📄 Histórico

- **v2:** PostgreSQL + Prisma, imagens em object storage e painel de gerenciamento de conteúdo.
- **v1:** site institucional com Supabase e captação de leads.