// =====================================================================
// Sabor da Roça – monta a página a partir de dados/loja.json
// =====================================================================
//
// Fluxo:
//   1. Busca o arquivo JSON (fetch)
//   2. Preenche links, textos, preços, pratos, complementos e horários
//   3. Calcula se a loja está aberta AGORA no fuso horário da loja
//
// Regra de segurança: textos vindos dos dados são inseridos com
// textContent (nunca innerHTML). Assim, mesmo que alguém escreva
// "<script>" no JSON, aquilo aparece como texto, e não é executado.
// =====================================================================

const ARQUIVO_DADOS = 'dados/loja.json';

const DIAS = ['domingo', 'segunda', 'terca', 'quarta', 'quinta', 'sexta', 'sabado'];
const NOMES_DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];

document.addEventListener('DOMContentLoaded', iniciar);

async function iniciar() {
  document.getElementById('ano').textContent = new Date().getFullYear();
  configurarBalao();

  try {
    // cache: 'no-cache' -> o navegador sempre confere se o JSON mudou.
    // Assim, um reajuste de preço aparece na hora para o cliente.
    const resposta = await fetch(ARQUIVO_DADOS, { cache: 'no-cache' });
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    const loja = await resposta.json();

    preencherLinks(loja);
    preencherCampos(loja);
    montarPrecos(loja.marmitas.precos);
    montarPratos(loja.marmitas.pratos);
    montarComplementos(loja.complementos);
    montarHorarios(loja.horarios);
    atualizarStatus(loja);
    setInterval(() => atualizarStatus(loja), 60 * 1000); // reavalia a cada minuto
  } catch (erro) {
    mostrarErro(erro);
  }
}

// ---------------------------------------------------------------------
// Links: data-link="ifood" | "99food" | "instagram" | "maps"
//        data-whats="mensagem pronta"
// ---------------------------------------------------------------------
function preencherLinks(loja) {
  const e = loja.endereco;
  const enderecoBusca = `${e.rua}, ${e.bairro}, ${e.cidade} - ${e.uf}`;

  const links = {
    ifood: loja.links.ifood,
    '99food': loja.links['99food'],
    instagram: loja.contato.instagram ? `https://www.instagram.com/${loja.contato.instagram}/` : '',
    maps: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(enderecoBusca)}`,
  };

  document.querySelectorAll('[data-link]').forEach((el) => {
    const url = links[el.dataset.link];
    if (url) el.href = url;
    else el.hidden = true; // sem link cadastrado -> o botão não aparece
  });

  document.querySelectorAll('[data-whats]').forEach((el) => {
    const mensagem = el.dataset.whats;
    el.href = `https://wa.me/${loja.contato.whatsapp}` +
      (mensagem ? `?text=${encodeURIComponent(mensagem)}` : '');
  });
}

// ---------------------------------------------------------------------
// Textos simples: data-campo="..."
// ---------------------------------------------------------------------
function preencherCampos(loja) {
  const menorPreco = Math.min(...loja.marmitas.precos.map((p) => p.valor));
  const plataformas = [
    loja.links.ifood && 'iFood',
    loja.links['99food'] && '99Food',
  ].filter(Boolean); // remove as que estão vazias

  const campos = {
    'preco-minimo': formatarMoeda(menorPreco),
    plataformas: juntarComE(plataformas),
    rua: loja.endereco.rua,
    'bairro-cidade': `${loja.endereco.bairro} – ${loja.endereco.cidade}/${loja.endereco.uf}`,
    whatsapp: formatarTelefone(loja.contato.whatsapp),
    pagamento: capitalizar(juntarComE(loja.pagamentoNaLoja)),
    instagram: `@${loja.contato.instagram}`,
  };

  document.querySelectorAll('[data-campo]').forEach((el) => {
    const valor = campos[el.dataset.campo];
    if (valor !== undefined) el.textContent = valor;
  });
}

// ---------------------------------------------------------------------
// Tábuas de preço das marmitas
// ---------------------------------------------------------------------
function montarPrecos(precos) {
  const alvo = document.getElementById('precos');
  alvo.replaceChildren(); // limpa o conteúdo anterior

  precos.forEach(({ tamanho, valor }) => {
    const [reais, centavos] = valor.toFixed(2).split('.');

    const tabua = criar('div', 'tabua madeira');
    tabua.append(
      criar('span', 'tamanho', `Tamanho ${tamanho}`),
      (() => {
        const preco = criar('div', 'preco');
        preco.setAttribute('aria-label', `${formatarMoeda(valor)}`);
        preco.append(
          criar('span', 'moeda', 'R$'),
          criar('span', 'reais', reais),
          criar('span', 'centavos', `,${centavos}`),
        );
        return preco;
      })(),
      criar('span', 'traco'),
    );
    alvo.append(tabua);
  });
}

// ---------------------------------------------------------------------
// Cartões dos pratos (só os marcados como disponíveis)
// ---------------------------------------------------------------------
function montarPratos(pratos) {
  const alvo = document.getElementById('pratos');
  alvo.replaceChildren();

  pratos
    .filter((prato) => prato.disponivel !== false)
    .forEach(({ nome, descricao }) => {
      const cartao = criar('div', 'marmita');
      cartao.append(criar('h3', null, nome));
      if (descricao) cartao.append(criar('p', null, descricao));
      alvo.append(cartao);
    });
}

// ---------------------------------------------------------------------
// Caldos, bebidas, doces...
// ---------------------------------------------------------------------
function montarComplementos(grupos) {
  const alvo = document.getElementById('complementos');
  alvo.replaceChildren();

  grupos.forEach(({ titulo, detalhe, itens }) => {
    const folha = criar('div', 'folha');
    const faixa = criar('span', 'faixa', titulo);
    if (detalhe) faixa.append(' ', criar('small', null, `· ${detalhe}`));
    folha.append(faixa);
    itens.forEach((item) => folha.append(criar('div', 'item', item)));
    alvo.append(folha);
  });
}

// ---------------------------------------------------------------------
// Tabela de horários. Se todos os dias forem iguais, mostra numa linha só.
// ---------------------------------------------------------------------
function montarHorarios(horarios) {
  const alvo = document.getElementById('horarios');
  const textoDia = (h) => (h ? `${exibirHora(h.abre)} às ${exibirHora(h.fecha)}` : 'Fechado');
  const textos = DIAS.map((dia) => textoDia(horarios[dia]));

  if (textos.every((t) => t === textos[0])) {
    alvo.textContent = textos[0] === 'Fechado' ? 'Fechado' : `Todos os dias, das ${textos[0]}`;
    return;
  }

  const lista = criar('ul', 'lista-horarios');
  // Começa na segunda, que é como as pessoas costumam ler a semana
  [1, 2, 3, 4, 5, 6, 0].forEach((i) => {
    const li = criar('li');
    li.append(criar('span', null, NOMES_DIAS[i]), criar('span', null, textos[i]));
    lista.append(li);
  });
  alvo.replaceChildren(lista);
}

// ---------------------------------------------------------------------
// "Aberto agora" / "Fechado agora"
// Usa o horário de Blumenau, e não o do celular do visitante:
// quem acessar de outro fuso ainda vê a informação certa.
// ---------------------------------------------------------------------
function atualizarStatus(loja) {
  const { diaSemana, minutos } = agoraNaLoja(loja.fusoHorario);
  const status = calcularStatus(loja.horarios, diaSemana, minutos);

  const el = document.getElementById('status');
  const ponto = criar('span', 'ponto');
  ponto.style.background = status.aberto ? 'var(--verde)' : 'var(--vermelho)';
  el.replaceChildren(ponto, status.texto);
}

function calcularStatus(horarios, diaSemana, minutos) {
  const hoje = horarios[DIAS[diaSemana]];
  const ontem = horarios[DIAS[(diaSemana + 6) % 7]];

  // Caso 1: expediente de hoje
  if (hoje) {
    const abre = paraMinutos(hoje.abre);
    let fecha = paraMinutos(hoje.fecha);
    if (fecha <= abre) fecha += 24 * 60; // fecha depois da meia-noite
    if (minutos >= abre && minutos < fecha) {
      return { aberto: true, texto: `Aberto agora · até ${exibirHora(hoje.fecha)}` };
    }
  }

  // Caso 2: madrugada, ainda dentro do expediente que começou ontem
  if (ontem) {
    const abre = paraMinutos(ontem.abre);
    const fecha = paraMinutos(ontem.fecha);
    if (fecha < abre && minutos < fecha) {
      return { aberto: true, texto: `Aberto agora · até ${exibirHora(ontem.fecha)}` };
    }
  }

  // Fechado: procura a próxima abertura nos próximos 7 dias
  for (let i = 0; i < 7; i++) {
    const h = horarios[DIAS[(diaSemana + i) % 7]];
    if (!h) continue;
    if (i === 0 && minutos >= paraMinutos(h.abre)) continue; // hoje já passou
    const quando = i === 0 ? 'hoje' : i === 1 ? 'amanhã' : NOMES_DIAS[(diaSemana + i) % 7].toLowerCase();
    return { aberto: false, texto: `Fechado agora · abre ${quando} às ${exibirHora(h.abre)}` };
  }
  return { aberto: false, texto: 'Fechado no momento' };
}

function agoraNaLoja(fuso) {
  // Intl.DateTimeFormat converte "agora" para o fuso informado
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: fuso, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date());

  const pegar = (tipo) => partes.find((p) => p.type === tipo).value;
  const diaSemana = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(pegar('weekday'));
  const minutos = Number(pegar('hour')) * 60 + Number(pegar('minute'));
  return { diaSemana, minutos };
}

// ---------------------------------------------------------------------
// Balão do WhatsApp: aparece 4s depois de abrir a página
// ---------------------------------------------------------------------
function configurarBalao() {
  const balao = document.getElementById('balao');
  setTimeout(() => balao.classList.add('visivel'), 4000);
  document.getElementById('fecharBalao').addEventListener('click', () => {
    balao.classList.remove('visivel');
  });
}

// ---------------------------------------------------------------------
// Se o JSON não carregar, avisa o visitante e mostra o caminho alternativo
// ---------------------------------------------------------------------
function mostrarErro(erro) {
  console.error('Falha ao carregar dados/loja.json:', erro);
  if (location.protocol === 'file:') {
    console.warn('Dica: abrindo o arquivo direto (file://) o navegador bloqueia o fetch. ' +
      'Use o Live Server do VS Code ou rode "python3 -m http.server" na pasta do projeto.');
  }
  const aviso = criar('p', 'aviso-erro',
    'Não conseguimos carregar o cardápio agora. Recarregue a página ou fale com a gente pelo WhatsApp (47) 99936-6896.');
  document.getElementById('pratos').replaceChildren(aviso);
}

// =====================================================================
// Funções utilitárias
// =====================================================================

// Cria um elemento com classe e texto opcionais
function criar(tag, classe, texto) {
  const el = document.createElement(tag);
  if (classe) el.className = classe;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

// 26 -> "R$ 26,00"
function formatarMoeda(valor) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

// "5547999366896" -> "+55 47 99936-6896"
function formatarTelefone(numero) {
  const m = numero.match(/^(\d{2})(\d{2})(\d{4,5})(\d{4})$/);
  return m ? `+${m[1]} ${m[2]} ${m[3]}-${m[4]}` : numero;
}

// "09:00" -> 540 (minutos desde a meia-noite)
function paraMinutos(hora) {
  const [h, m] = hora.split(':').map(Number);
  return h * 60 + m;
}

// "24:00" -> "00:00" (para exibição)
function exibirHora(hora) {
  return hora === '24:00' ? '00:00' : hora;
}

// ["Pix", "dinheiro", "cartão"] -> "Pix, dinheiro e cartão"
function juntarComE(lista) {
  if (lista.length <= 1) return lista.join('');
  return `${lista.slice(0, -1).join(', ')} e ${lista[lista.length - 1]}`;
}

function capitalizar(texto) {
  return texto.charAt(0).toUpperCase() + texto.slice(1);
}
