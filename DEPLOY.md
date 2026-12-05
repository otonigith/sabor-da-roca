# Como colocar o site no ar (de graça, 24h, qualquer dispositivo)

Hospedagem escolhida: **GitHub Pages**.

- Custo: R$ 0
- Fica no ar 24h, sem "dormir"
- HTTPS (cadeado) automático
- Servido por CDN: rápido em celular, tablet e computador
- Toda atualização é só um `git push`

Por que não um servidor próprio? O site é **estático**: não processa pedidos, não tem login, não guarda dados de clientes. Os pedidos acontecem no iFood e no WhatsApp. Um servidor só traria custo, manutenção e mais pontos de falha.

---

## Passo 1 – Criar conta no GitHub

Acesse https://github.com e crie uma conta gratuita.
Escolha bem o nome de usuário: ele vai aparecer no endereço do site.

## Passo 2 – Instalar e configurar o Git (uma vez só)

```bash
sudo apt install git
git config --global user.name "Seu Nome"
git config --global user.email "seu-email@exemplo.com"
```

> O Git é o programa que controla as versões do seu código.
> O GitHub é o site que guarda essas versões na internet.

## Passo 3 – Criar o repositório no GitHub

1. No GitHub, clique em **New repository**
2. Nome: `sabor-da-roca`
3. Marque **Public** (o GitHub Pages gratuito exige repositório público)
4. **Não** marque "Add a README" (o projeto já tem um)
5. Clique em **Create repository**

## Passo 4 – Enviar o projeto

Dentro da pasta do projeto, no terminal:

```bash
cd ~/projetos/sabor-da-roca
git init                      # transforma a pasta num repositório Git
git add .                     # seleciona todos os arquivos
git commit -m "Primeira versão do site"   # salva uma "foto" do projeto
git branch -M main            # nomeia o ramo principal como "main"
git remote add origin https://github.com/SEU-USUARIO/sabor-da-roca.git
git push -u origin main       # envia para o GitHub
```

Na hora do `push`, o GitHub pede usuário e **senha**. Atenção: a senha da conta **não funciona** aqui.
Gere um token em: GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic) → Generate new token, marcando o escopo `repo`. Cole o token no lugar da senha.

## Passo 5 – Ativar o GitHub Pages

1. No repositório, vá em **Settings → Pages**
2. Em *Source*, escolha **Deploy from a branch**
3. Branch: **main**, pasta: **/ (root)** → **Save**
4. Espere 1 a 2 minutos

O site ficará em:
**https://SEU-USUARIO.github.io/sabor-da-roca/**

Teste no celular, usando o 4G (sem o Wi-Fi de casa), para ter certeza de que está público.

---

## Como atualizar preço, prato ou horário

1. Edite **somente** o arquivo `dados/loja.json`
2. Confira localmente no VS Code com o Live Server
3. Envie:

```bash
git add dados/loja.json
git commit -m "Reajuste das marmitas"
git push
```

Em cerca de 1 minuto o site está atualizado.

### Exemplos de edição no `loja.json`

- **Mudar preço:** `"valor": 29.99` (use **ponto** como separador, não vírgula)
- **Tirar um prato do dia sem apagar:** `"disponivel": false`
- **Fechar no domingo:** `"domingo": null`
- **Fechar depois da meia-noite:** `"sexta": { "abre": "18:00", "fecha": "02:00" }`
- **Colocar o link do 99Food:** preencha `"99food": "https://..."` e os botões aparecem sozinhos

> ⚠️ JSON é exigente: uma vírgula a mais ou faltando quebra o arquivo inteiro.
> Se o cardápio sumir depois de uma edição, cole o conteúdo em https://jsonlint.com para achar o erro.
> O VS Code também sublinha o erro em vermelho.

---

## Domínio próprio (opcional, não é de graça)

Para usar `sabordaroca.com.br` no lugar de `github.io`:
- Registre no https://registro.br (cerca de R$ 40/ano)
- No GitHub: Settings → Pages → Custom domain
- No Registro.br: configure o DNS conforme a documentação do GitHub Pages

## Alternativas equivalentes

| Serviço | Quando escolher |
|---|---|
| Cloudflare Pages | Quer mais velocidade e estatísticas de acesso gratuitas |
| Netlify | Quer publicar arrastando a pasta, sem usar Git |

Todas são gratuitas para um site deste porte.
