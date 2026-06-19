<div align="center">

# 🚜 AgroManut

### Aplicativo de Controle de Manutenção de Máquinas Agrícolas

*Substituindo o caderno e o "achismo" por alertas inteligentes de manutenção preventiva.*

<br>

![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)
![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)
![Canvas API](https://img.shields.io/badge/Canvas_API-FF6F00?style=for-the-badge&logo=html5&logoColor=white)

![Status](https://img.shields.io/badge/status-protótipo_funcional-success?style=flat-square)
![Frameworks](https://img.shields.io/badge/frameworks-nenhum-blue?style=flat-square)
![Responsivo](https://img.shields.io/badge/responsivo-sim-success?style=flat-square)
![Disciplina](https://img.shields.io/badge/Extensão_III-01%2F2026-7a5af8?style=flat-square)

</div>

---

## 📑 Sumário

- [💡 Sobre o Projeto](#-sobre-o-projeto)
  - [O Problema](#-o-problema)
  - [A Solução](#-a-solução)
- [📊 Mercado e Oportunidade](#-mercado-e-oportunidade)
- [💰 Modelo de Negócio](#-modelo-de-negócio)
- [🌱 Impacto e Benefícios](#-impacto-e-benefícios)
- [🖥️ O Protótipo](#️-o-protótipo)
  - [🎯 Objetivo](#-objetivo)
  - [🧩 Telas e Funcionalidades](#-telas-e-funcionalidades)
  - [🔄 Fluxo de Navegação](#-fluxo-de-navegação)
  - [🗂️ Modelo de Dados](#️-modelo-de-dados)
  - [⚙️ Ciclo de Vida da Manutenção](#️-ciclo-de-vida-da-manutenção)
- [🚀 Como Executar](#-como-executar)
- [📁 Estrutura de Arquivos](#-estrutura-de-arquivos)
- [🎨 Design](#-design)
- [👥 Autores](#-autores)
- [📚 Fontes](#-fontes)

---

## 💡 Sobre o Projeto

> 🌾 *Você sabia que uma única parada não planejada pode tirar até **25% da disponibilidade** de um trator ou de uma colheitadeira — e quase sempre isso acontece no meio da safra, quando cada hora parada vira prejuízo?*

No Brasil, **mais da metade das máquinas agrícolas já passou dos 15 anos de uso**, mas boa parte das fazendas ainda controla a manutenção em cadernos ou na memória do operador. O resultado é sempre o mesmo: **quebra na hora errada, conserto caro e janela de colheita perdida.**

O **AgroManut** nasce para resolver exatamente isso.

### 🔴 O Problema

A maioria das fazendas — em especial os **pequenos e médios produtores** — ainda controla a manutenção de tratores, colheitadeiras e pulverizadores em cadernos, planilhas soltas ou apenas na memória do operador.

| Sem o AgroManut ❌ | Consequência |
|---|---|
| 📓 Registro em caderno ou na memória | Manutenções esquecidas ou feitas tarde demais |
| 🔧 Manutenção corretiva (reativa) | Consertos de emergência **muito mais caros** |
| ⏰ Sem controle de horas de uso | Quebras inesperadas em plena safra |
| 📉 Sem histórico organizado | Máquina **perde valor** na revenda |

### 🟢 A Solução

Criamos um **aplicativo simples (web e mobile)** em que o operador registra em poucos segundos:

- ⏱️ A **hora de uso atual** da máquina (horímetro)
- 🛢️ A **troca de óleo** e a **troca de filtros**
- 🛠️ Pequenos reparos e **observações com foto**

A partir desses registros, o app **calcula sozinho** quando cada máquina está perto da próxima manutenção e **envia alertas com antecedência** ao responsável.

```
  📓 Caderno + "achismo"        ➜        📱 Histórico digital + alertas automáticos
  🔧 Manutenção CORRETIVA       ➜        🗓️ Manutenção PREVENTIVA
  💸 Cara e na hora errada       ➜        💰 Barata e planejada
```

> ✅ **Tudo isso sem precisar de sensores nem de equipamentos caros instalados na máquina.**

**🎯 Público-alvo:** pequenos e médios produtores rurais e gestores de frota agrícola.

---

## 📊 Mercado e Oportunidade

<div align="center">

| 🚜 Tratores | 🌾 Colheitadeiras | 💨 Pulverizadores | 📈 Projeção 2030 |
|:---:|:---:|:---:|:---:|
| **1,35 milhão** | **217 mil** | **82,5 mil** | **1,8 milhão** |

</div>

- 🇧🇷 O Brasil tem **~1,65 milhão de máquinas agrícolas** em operação.
- 📅 A **idade média da frota é de 15 anos** (18 anos no caso dos tratores) — máquinas que exigem manutenção constante.
- 🌐 Apenas **33,9% das propriedades rurais têm acesso à internet** → reforça a necessidade de um app **leve e que funcione offline**.
- 📍 **Minas Gerais**, com forte mecanização e muitos pequenos/médios produtores, é um excelente mercado para iniciar.

---

## 💰 Modelo de Negócio

Implantação **100% digital**, modelo de **assinatura (SaaS)**, sem nenhum equipamento instalado na máquina.

| Plano | Preço | Máquinas | Recursos |
|:---|:---:|:---:|:---|
| 🆓 **Gratuito** | R$ 0 | até **2** | Porta de entrada para o pequeno produtor |
| 🌱 **Produtor** | **R$ 29,90**/mês | até **10** | Alertas e relatórios |
| 🏡 **Fazenda** | **R$ 79,90**/mês | **ilimitadas** | Vários operadores + exportação de relatórios |

> ☁️ **Infraestrutura:** app web e mobile (Android/iOS) com funcionamento **offline** e sincronização quando houver internet, servidores em nuvem, notificações automáticas e cálculo dos intervalos de manutenção.

---

## 🌱 Impacto e Benefícios

- 🛑 **Menos paradas inesperadas** — a manutenção preventiva pode reduzir a perda de produtividade em quase **30%**.
- 💵 **Economia direta** — troca da manutenção corretiva (cara) pela preventiva (barata).
- ♻️ **Mais vida útil e melhor revenda** — um histórico organizado valoriza a máquina.
- 📊 **Decisões com base em dados** — o produtor sabe o estado e o custo de cada máquina.
- 🚀 **Potencial de expansão** — revendas, cooperativas e prestadores de serviço também podem adotar o app.

---

## 🖥️ O Protótipo

Esta entrega é um **protótipo funcional e interativo** que simula visualmente todo o fluxo operacional do AgroManut, construído **exclusivamente com HTML, CSS e JavaScript puro (sem frameworks)**.

### 🎯 Objetivo

Demonstrar, como se fosse um software real, o sistema de **Registro de Manutenção de Máquinas**: navegar entre telas, executar operações **CRUD** completas e visualizar indicadores — tudo com **dados mockados em memória** (sem backend ou banco de dados).

### 🛠️ Tecnologias

<div align="center">

| Camada | Tecnologia |
|:---:|:---|
| 🎨 Estrutura | HTML5 semântico |
| 💅 Estilo | CSS3 puro (Flexbox, Grid, variáveis, animações) |
| 🧠 Lógica | JavaScript ES6+ (Vanilla) |
| 📈 Gráficos | **Canvas API** (rosca, barras e área — animados) |
| 🧭 Navegação | SPA com roteamento por *hash* (`#/rota`) |

</div>

> 🔌 **Zero dependências externas:** nenhum CDN, nenhuma biblioteca. Funciona offline, basta abrir o `index.html`.

### 🧩 Telas e Funcionalidades

<details open>
<summary><b>📊 Dashboard</b></summary>

- 5 indicadores (KPIs): máquinas cadastradas, em manutenção, manutenções concluídas, pendentes e preventivas próximas.
- 5 gráficos em **Canvas**: manutenções por mês, máquinas por status, manutenções por tipo, custo mensal e máquinas por setor.
- Tabela de **próximas manutenções preventivas** com barra de progresso por horímetro.
- Painel de **alertas** e **atividade recente**.
</details>

<details>
<summary><b>🚜 Cadastro de Máquinas</b></summary>

- **CRUD completo** (criar, consultar, editar, excluir).
- Busca em tempo real, filtros (tipo / setor / status), ordenação por coluna e paginação.
- Campos: código, nome, tipo, fabricante, modelo, setor, data de aquisição, horímetro, intervalo de manutenção, status e observações.
</details>

<details>
<summary><b>🔧 Registro de Manutenções</b></summary>

- **Abrir, atualizar status, encerrar e excluir** ordens de serviço.
- Tipos: **Preventiva**, **Corretiva** e **Preditiva**.
- Encerramento reinicia a contagem do horímetro (preventivas).
- Busca, filtros, ordenação e paginação.
</details>

<details>
<summary><b>📜 Histórico</b></summary>

- **Linha do tempo** completa de eventos, agrupada por data ("Hoje", "Ontem"…).
- Mostra usuário responsável, data/hora e tipo de evento, com filtros e busca.
</details>

<details>
<summary><b>📄 Relatórios</b></summary>

- Relatórios de Máquinas, Manutenções, por Período e por Status.
- **Exportação real** para **Excel (.xls)** e **PDF** (via impressão formatada).
</details>

#### ✨ Experiência do Usuário

`Modais` · `Toasts de sucesso/erro` · `Loading simulado` · `Confirmação de exclusão` · `Paginação` · `Filtros avançados` · `Ordenação de tabelas` · `Busca global em tempo real` · `Sidebar recolhível` · `Layout responsivo`

### 📦 Dados Mockados

<div align="center">

| 🚜 Máquinas | 🔧 Manutenções | 🏭 Setores | 👷 Responsáveis |
|:---:|:---:|:---:|:---:|
| **24** | **60** | **6** | **10** |

</div>

> Os dados são gerados por um **PRNG com semente fixa**, ou seja, a base é **estável a cada carregamento** — ideal para demonstração e apresentação.

### 🔄 Fluxo de Navegação

```mermaid
flowchart LR
    A([🚜 AgroManut]) --> B[📊 Dashboard]
    A --> C[🚜 Máquinas]
    A --> D[🔧 Manutenções]
    A --> E[📜 Histórico]
    A --> F[📄 Relatórios]

    C -->|CRUD| C1[➕ Nova / ✏️ Editar / 🗑️ Excluir]
    D -->|Fluxo| D1[📂 Abrir → 🔄 Atualizar → ✅ Encerrar]
    F -->|Exportar| F1[📊 Excel / 📕 PDF]

    style A fill:#039855,color:#fff,stroke:#05603a
    style B fill:#ecfdf3,stroke:#039855
    style C fill:#ecfdf3,stroke:#039855
    style D fill:#ecfdf3,stroke:#039855
    style E fill:#ecfdf3,stroke:#039855
    style F fill:#ecfdf3,stroke:#039855
```

### 🗂️ Modelo de Dados

```mermaid
erDiagram
    MAQUINA ||--o{ MANUTENCAO : "possui"
    MANUTENCAO ||--o{ EVENTO : "gera"
    MAQUINA ||--o{ EVENTO : "registra"

    MAQUINA {
        string codigo PK
        string nome
        string tipo
        string fabricante
        string modelo
        string setor
        int    horimetro
        int    intervalo
        string status
    }
    MANUTENCAO {
        string numero PK
        string maquinaId FK
        string tipo "Preventiva/Corretiva/Preditiva"
        string servico
        string responsavel
        date   dataAbertura
        float  custo
        string status
    }
    EVENTO {
        int    id PK
        string tipo
        date   datetime
        string usuario
    }
```

### ⚙️ Ciclo de Vida da Manutenção

```mermaid
stateDiagram-v2
    [*] --> Aberta
    Aberta --> EmAndamento: iniciar serviço
    Aberta --> AguardandoPeca: falta peça
    EmAndamento --> AguardandoPeca: falta peça
    AguardandoPeca --> EmAndamento: peça chegou
    EmAndamento --> Concluida: encerrar ✅
    Aberta --> Cancelada
    Concluida --> [*]
    Cancelada --> [*]
```

---

## 🚀 Como Executar

### Opção 1 — Mais simples ✅ (recomendada)

> 🖱️ Basta dar **duplo clique** no arquivo **`index.html`**. Ele abre direto no navegador (Chrome, Edge ou Firefox). **Não precisa de internet, servidor ou instalação.**

### Opção 2 — Com servidor local (opcional)

Útil principalmente para testar a **exportação em PDF**. No **PowerShell**, dentro da pasta do projeto:

```powershell
cd "$env:USERPROFILE\Desktop\Extensão2-trab2"
python -m http.server 8000
```

Depois acesse no navegador:

```
http://localhost:8000
```

> 💡 **Dica:** pressione a tecla `/` em qualquer tela para focar a busca global.

---

## 📁 Estrutura de Arquivos

```
Extensão2-trab2/
├── 📄 index.html      → Estrutura da SPA (sidebar, header, área dinâmica)
├── 🎨 style.css       → Design system completo e responsivo
├── 🧠 script.js       → Dados, CRUD, gráficos, navegação e UX
└── 📘 README.md       → Este arquivo
```

---

## 🎨 Design

Interface **clean e corporativa**, inspirada em sistemas modernos como **SAP**, **TOTVS**, **Jira Service Management** e **Monday.com**.

- 🟢 Paleta profissional em **verde agrícola** + neutros
- 🌑 Sombras suaves e cantos arredondados
- 🧊 Cards informativos e tabelas modernas
- 🔣 Ícones em **SVG inline** (sem dependências)
- 📱 **Responsivo** para desktop, tablet e celular

---

## 👥 Autores

> 🎓 Trabalho desenvolvido para a **Disciplina de Extensão III — 01/2026**

| Nome |
|:---|
| 👨‍💻 **Alexssander José de Oliveira de Castro** |
| 👨‍💻 **Lucas Amaral Luciano** |
| 👨‍💻 **Pablo Vinícius de Lima Souza** |

---

## 📚 Fontes

- 📕 *Panorama Setorial de Máquinas Agrícolas no Brasil 2025* — BIM (Boschi Inteligência de Mercado)
- 📰 *Revista Cultivar* e *RZK Agro* — manutenção preventiva de máquinas agrícolas (2024)

---

<div align="center">

### 🌾 *"Cada máquina parada na hora errada é dinheiro perdido e safra comprometida."*

**Vamos juntos cuidar das máquinas que alimentam o país.** 🚜💚

<br>

![Made with HTML CSS JS](https://img.shields.io/badge/feito_com-HTML_+_CSS_+_JS-039855?style=for-the-badge)

</div>
