# Paelito — App da Paella Beneficente ABADEUS (`sgpb-app`)

Aplicativo mobile e web desenvolvido em **React Native + Expo** para a **Paella Beneficente ABADEUS** (Criciúma/SC). Permite a compra antecipada via Pix com geração de voucher QR Code, operação de check-in no dia do evento com leitor de câmera e modo de contingência offline via SQLite.

> Backend oficial: **[sgpb-api](../sgpb-api)** (Java 25 + Spring Boot 4 + PostgreSQL 16)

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
- **[sgpb-api](../sgpb-api)** rodando em `http://localhost:8080`

### 1. Instalar dependências
```bash
npm install
