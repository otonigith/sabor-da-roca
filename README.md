# Sabor da Roça – Site

Site do restaurante **Sabor da Roça – Comida Mineira** (Água Verde, Blumenau/SC).
Apresenta o cardápio e os preços das marmitas, e direciona o cliente para o iFood, o 99Food e o WhatsApp.

## Estrutura

```
sabor-da-roca/
├── index.html        → estrutura da página
├── css/style.css     → aparência (cores, fontes, layout, responsivo)
├── js/main.js        → lê o JSON e monta a página; calcula "aberto/fechado"
├── dados/loja.json   → ⭐ ÚNICO lugar para editar preços, pratos, horários e contatos
├── img/              → imagens (logo, fotos)
├── DEPLOY.md         → como publicar e atualizar o site
└── README.md
```

## Arquitetura

O site é **estático**: não há servidor processando nada.

```
dados/loja.json  ──fetch──▶  js/main.js  ──monta──▶  index.html (no navegador do cliente)
```

- **Dados** (`loja.json`) ficam separados da **apresentação** (`index.html` e `style.css`).
- Para trocar preço ou prato, ninguém precisa mexer em HTML.
- Se um dia houver painel administrativo ou API, basta trocar o `ARQUIVO_DADOS` em `main.js` por uma URL de API que devolva o mesmo formato. O resto do site continua igual.

## Rodar localmente

O `fetch` do JSON **não funciona** abrindo o `index.html` com dois cliques (`file://`), porque o navegador bloqueia por segurança. Use um servidor local:

- **VS Code:** extensão *Live Server* → botão "Go Live"
- **Terminal:** `python3 -m http.server` na pasta do projeto e acesse http://localhost:8000

## Pendências

- [ ] Link da loja no 99Food (`links.99food` em `loja.json`; os botões ficam ocultos enquanto estiver vazio)
- [ ] Confirmar o número do WhatsApp
- [ ] Conferir horários e cardápio com o iFood
- [ ] Logo original em PNG na pasta `img/` (e ativar a `og:image` no `index.html`)
- [ ] Publicar no GitHub Pages (ver `DEPLOY.md`)
