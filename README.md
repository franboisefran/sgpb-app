<p align="center">
  <a href="https://github.com/franboisefran/sgpb-api">API</a> · <a href="https://github.com/franboisefran/sgpb-api#paelito-web">Web</a> · <strong>App Mobile</strong>
</p>

# Paelito — App da Paella Beneficente ABADEUS (`sgpb-app`)

Aplicativo mobile e web desenvolvido em **React Native + Expo** para a **Paella Beneficente ABADEUS** (Criciúma/SC). Permite a compra antecipada via Pix com geração de voucher QR Code, operação de check-in no dia do evento com leitor de câmera e modo de contingência offline via SQLite.

Projeto acadêmico do curso de **Ciência da Computação/UNESC** para as disciplinas de **Desenvolvimento para Dispositivos Móveis** e **Engenharia de Software I** (a partir da especificação do Prof. Matheus Leandro Ferreira).

> **Ecossistema:** [API REST (`sgpb-api`)](https://github.com/franboisefran/sgpb-api) (Java 25 + Spring Boot 4 + PostgreSQL 16) · [Landing Page (`Paelito Web`)](https://github.com/franboisefran/sgpb-api#paelito-web) (React + Vite)

---

## Capturas de tela

### Jornada do apoiador
<p align="center">
  <img src="./assets/screenshots/cliente-inicio.jpeg" alt="Tela inicial do apoiador com campanha e impacto social" width="195" />
  <img src="./assets/screenshots/cliente-cardapio.jpeg" alt="Cardápio solidário com variações de paellas e preços" width="195" />
  <img src="./assets/screenshots/cliente-pedidos.jpeg" alt="Meus ingressos e pedidos do apoiador" width="195" />
  <img src="./assets/screenshots/cliente-evento.jpeg" alt="História do evento e impacto social da ABADEUS" width="195" />
</p>

### Administração & Check-in
<p align="center">
  <img src="./assets/screenshots/admin-inicio.jpeg" alt="Painel administrativo com arrecadação, porções e retiradas" width="195" />
  <img src="./assets/screenshots/admin-pedidos.jpeg" alt="Gestão de pedidos com filtros, busca e exportação CSV" width="195" />
  <img src="./assets/screenshots/admin-checkin.jpeg" alt="Check-in com leitor de QR Code e validação por código" width="195" />
  <img src="./assets/screenshots/admin-estoque.jpeg" alt="Controle de estoque e lotes em tempo real" width="195" />
</p>

### Ponto de venda parceiro
<p align="center">
  <img src="./assets/screenshots/parceiro-portal.jpeg" alt="Portal restrito do ponto de venda parceiro" width="195" />
  <img src="./assets/screenshots/parceiro-venda.jpeg" alt="Modal de registro de venda presencial pelo parceiro" width="195" />
</p>

---

## Stack & Bibliotecas

- **React Native** & **Expo** (Android, iOS e Web)
- **Expo Camera** (leitor de QR Code no check-in)
- **Expo SQLite** (banco local para modo de contingência offline)
- **React Native QRCode SVG** (geração dos vouchers digitais e Pix)
- **Expo File System & Sharing** (exportação de pedidos em CSV)
- **Expo Google Fonts** (`Baloo 2` + `Poppins`)

---

## Perfis & Funcionalidades

| Perfil | Acesso no App |
| :--- | :--- |
| **Comprador (`BUYER`)** | Campanha solidária, catálogo agrupado, checkout com doação opcional e código de parceiro, pagamento Pix (reserva de 15 min), vouchers com QR Code e informações do evento |
| **Voluntário (`VOLUNTEER`)** | Scanner de QR Code com trava contra retirada duplicada, validação manual por código, modo offline com fila de sincronização e consulta de pedidos |
| **Parceiro (`PARTNER`)** | Portal dedicado para registro de vendas presenciais atribuídas ao ponto de venda, sem acesso aos dados financeiros gerais |
| **Administrador (`ADMIN`)** | Dashboard em tempo real, venda balcão (Pix, cartão ou dinheiro), gestão de estoque e lotes, pausa/criação de produtos, cancelamento/estorno com justificativa, trilha de auditoria e exportação CSV |

---

## Como Executar Localmente

### Pré-requisitos
- **Node.js 20+**
- **[sgpb-api](https://github.com/franboisefran/sgpb-api)** rodando localmente em `http://localhost:8080` (ou apontando para a instância hospedada no Render)
- Aplicativo **Expo Go** no celular (opcional, para testar em dispositivo físico)

### 1. Clonar e instalar dependências
```bash
git clone [https://github.com/franboisefran/sgpb-app.git](https://github.com/franboisefran/sgpb-app.git)
cd sgpb-app
npm install
```

### 2. Iniciar o Expo
```bash
npx expo start
```

Escaneie o QR Code com o **Expo Go** (Android/iOS) ou pressione `w` no terminal para abrir a versão web.

> **Nota (API no celular físico):** ao testar em dispositivo físico com a API local, garanta que a URL base da API aponte para o IP da máquina na rede local (ou para a URL de produção no Render), pois `localhost` no celular aponta para o próprio aparelho.

---

## Referência do Projeto

- **Especificação:** *Projeto de Especificação Técnica — Sistema de Gestão e Venda da Paella Beneficente da ABADEUS | Site e Aplicativo Mobile* (Outubro de 2026 — Prof. Matheus Leandro Ferreira · Ciência da Computação — UNESC)
- **Instituição beneficiada:** ABADEUS — Centro de Inovação Social (Criciúma/SC)