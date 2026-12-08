# Minhas Finanças (app para celular)

App de controle financeiro feito com **React Native + Expo (SDK 58) + TypeScript**.
Nesta versão os dados ficam salvos **só no celular** (sem login).

## Como testar no iPhone com o Expo Go

Você precisa de um computador (Mac ou Windows) e do iPhone **na mesma rede Wi‑Fi**.

1. **No iPhone:** instale o app **Expo Go** pela App Store (é gratuito).
2. **No computador:** instale o **Node.js** versão LTS em https://nodejs.org (é só avançar no instalador).
3. **Baixe o código:** no GitHub, abra o repositório, troque para a branch
   `claude/brave-feynman-wj500p`, clique em **Code → Download ZIP** e descompacte.
4. **Abra o Terminal dentro da pasta `minhas-financas-app`:**
   - Mac: abra o app *Terminal*, digite `cd ` (com espaço) e arraste a pasta para a janela; aperte Enter.
   - Windows: abra a pasta no Explorador, clique na barra de endereço, digite `cmd` e aperte Enter.
5. Digite e aperte Enter (só na primeira vez; demora alguns minutos):
   ```
   npm install
   ```
6. Depois digite:
   ```
   npx expo start
   ```
   Vai aparecer um **QR code** no Terminal.
7. **No iPhone:** abra a **Câmera**, aponte para o QR code e toque no aviso “Abrir no Expo Go”.
   O app abre em alguns segundos.

### Se algo não funcionar
- **Não conecta / fica carregando:** o iPhone e o computador precisam estar no mesmo Wi‑Fi.
  Se não der, pare com `Ctrl + C` e rode `npx expo start --tunnel` (funciona até em redes diferentes).
- **Expo Go diz que o projeto é incompatível:** atualize o Expo Go na App Store.
- Para parar o app no computador: `Ctrl + C` no Terminal.

## Organização do código

| Arquivo | O que faz |
|---|---|
| `app/(tabs)/_layout.tsx` | As 4 abas de baixo |
| `app/(tabs)/index.tsx` | **Início**: resumo do mês e contas a pagar |
| `app/(tabs)/lancar.tsx` | **Lançar**: formulário (também usado para editar) |
| `app/(tabs)/extrato.tsx` | **Extrato**: lista, busca, filtros, pagar/editar/apagar, CSV |
| `app/(tabs)/relatorios.tsx` | **Relatórios**: categorias com limites, responsáveis, investimentos e gráfico de 6 meses |
| `lib/finance.ts` | Categorias, formas de pagamento, cálculos, datas e R$ |
| `lib/store.tsx` | Guarda os dados no celular (AsyncStorage) |
| `components/ui.tsx` | Cores e peças visuais (botões, chips, barras, seletor de mês) |

## Comandos úteis (para quem programa)

```
npm install         # instala dependências
npx expo start      # roda o app
npx tsc --noEmit    # checa os tipos
npm run lint        # checa o código
```
