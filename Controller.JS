// ============================================================
//  controller.js  –  A lógica do caos
//  Cada campo tem um "desafio" diferente para o usuário 😈
// ============================================================

// ---------- estado global ----------
const estado = { dia: null, mes: null, ano: null };

// ============================================================
//  DESAFIO 1 – DIA  →  botão fujão
//  O botão "Próximo Dia" foge do mouse toda vez que o usuário
//  tenta clicar. Só clicável via teclado ou sorte extrema.
// ============================================================
let diaAtual = 1;

function atualizarDisplayDia() {
  document.getElementById("display-dia").textContent =
    String(diaAtual).padStart(2, "0");
}

function fujarBotao(btn) {
  const largura = btn.offsetWidth  || 160;
  const altura  = btn.offsetHeight || 44;
  const margem  = 10;

  const maxX = window.innerWidth  - largura - margem;
  const maxY = window.innerHeight - altura  - margem;

  // Garante que nunca sai da tela
  const x = Math.floor(Math.random() * Math.max(1, maxX - margem)) + margem;
  const y = Math.floor(Math.random() * Math.max(1, maxY - margem)) + margem;

  btn.style.left = x + "px";
  btn.style.top  = y + "px";
}

function avancarDia() {
  diaAtual = diaAtual >= 31 ? 1 : diaAtual + 1;
  atualizarDisplayDia();
  confirmarDia();            // salva automaticamente ao clicar
}

function confirmarDia() {
  estado.dia = diaAtual;
  document.getElementById("status-dia").textContent = `✅ Dia ${String(diaAtual).padStart(2, "0")} capturado!`;
  verificarConclusao();
}

// Foge no hover
document.addEventListener("DOMContentLoaded", () => {
  atualizarDisplayDia();

  const btnDia = document.getElementById("btn-dia");

  // Posição inicial visível no centro-topo
  btnDia.style.left = (window.innerWidth / 2 - 80) + "px";
  btnDia.style.top  = "80px";

  // Foge no hover E ao mover o mouse em cima
  btnDia.addEventListener("mouseenter", () => fujarBotao(btnDia));
  btnDia.addEventListener("mousemove",  () => fujarBotao(btnDia));
  btnDia.addEventListener("click",      avancarDia);

  // Mês – roda secreta
  iniciarRodaMes();

  // Ano  – campo cursed
  iniciarCampoAno();

  // Botão salvar
  document.getElementById("btn-salvar").addEventListener("click", salvarData);
});


// ============================================================
//  DESAFIO 2 – MÊS  →  roda giratória invisível
//  O slider vai de 1–12 mas o valor real é embaralhado.
//  Os números no visor ficam tremendo e piscando.
// ============================================================
const nomesMeses = [
  "Janeiro","Fevereiro","Março","Abril",
  "Maio","Junho","Julho","Agosto",
  "Setembro","Outubro","Novembro","Dezembro"
];

// Mapeamento embaralhado (posição do slider ≠ mês real)
const mapaEmbaralhado = [7,11,3,1,9,5,12,2,8,4,10,6];

function iniciarRodaMes() {
  const slider = document.getElementById("slider-mes");
  const display = document.getElementById("display-mes");

  // Embaralha as letras do nome do mês
  function embaralharTexto(str) {
    return str.split("").sort(() => Math.random() - 0.5).join("");
  }

  // Atualiza display com texto trêmulo
  function atualizarMes() {
    const idx    = parseInt(slider.value) - 1;
    const mesReal = mapaEmbaralhado[idx];
    display.textContent = embaralharTexto(nomesMeses[mesReal - 1]);
    display.setAttribute("data-mes-real", mesReal);
  }

  // Trêmulo contínuo
  setInterval(() => {
    const mesReal = parseInt(display.getAttribute("data-mes-real") || "1");
    display.textContent = embaralharTexto(nomesMeses[mesReal - 1]);
  }, 400);

  slider.addEventListener("input", atualizarMes);
  atualizarMes();

  document.getElementById("btn-confirmar-mes").addEventListener("click", () => {
    const mesReal = parseInt(display.getAttribute("data-mes-real") || "1");
    estado.mes = mesReal;
    document.getElementById("status-mes").textContent =
      `✅ Mês ${nomesMeses[mesReal-1]} capturado!`;
    verificarConclusao();
  });
}


// ============================================================
//  DESAFIO 3 – ANO  →  teclado cursed
//  Cada tecla numérica digita um número ALEATÓRIO em vez do
//  número real. O usuário precisa ter muita sorte (ou usar
//  setas ↑↓ que funcionam normalmente, mas lentamente +1/-1).
// ============================================================
function iniciarCampoAno() {
  const input  = document.getElementById("input-ano");
  const status = document.getElementById("status-ano-hint");

  // Bloqueia a digitação normal e substitui por número random
  input.addEventListener("keydown", (e) => {
    if (e.key >= "0" && e.key <= "9") {
      e.preventDefault();
      const numAleatorio = Math.floor(Math.random() * 10);
      const pos = input.selectionStart;
      const val = input.value;
      input.value = val.slice(0, pos) + numAleatorio + val.slice(pos + 1);
      input.setSelectionRange(pos + 1, pos + 1);
      status.textContent = `🎲 Você tentou digitar ${e.key}, mas saiu ${numAleatorio}... sorte!`;
    }
  });

  document.getElementById("btn-confirmar-ano").addEventListener("click", () => {
    const ano = parseInt(input.value);
    if (ano >= 1900 && ano <= new Date().getFullYear()) {
      estado.ano = ano;
      document.getElementById("status-ano").textContent = `✅ Ano ${ano} capturado!`;
      verificarConclusao();
    } else {
      document.getElementById("status-ano").textContent =
        "❌ Ano inválido! Tente entre 1900 e " + new Date().getFullYear();
    }
  });
}


// ============================================================
//  VERIFICAÇÃO FINAL + SALVAR NO IndexedDB
// ============================================================
function verificarConclusao() {
  const tudo = estado.dia && estado.mes && estado.ano;
  const resumo = document.getElementById("resumo-final");
  const btnSalvar = document.getElementById("btn-salvar");

  if (tudo) {
    const dataFormatada = `${String(estado.dia).padStart(2,"0")}/${String(estado.mes).padStart(2,"0")}/${estado.ano}`;
    resumo.textContent   = `🎉 Data montada: ${dataFormatada}`;
    btnSalvar.disabled   = false;
    btnSalvar.classList.add("ativo");
  }
}

async function salvarData() {
  if (!estado.dia || !estado.mes || !estado.ano) return;

  const objeto = {
    dia:       estado.dia,
    mes:       estado.mes,
    ano:       estado.ano,
    dataISO:   `${estado.ano}-${String(estado.mes).padStart(2,"0")}-${String(estado.dia).padStart(2,"0")}`,
    criadoEm:  new Date().toISOString()
  };

  try {
    const id = await adicionarData(objeto);
    document.getElementById("msg-salvo").textContent =
      `💾 Salvo no IndexedDB com ID #${id}! Confira em Application → IndexedDB no DevTools.`;
    document.getElementById("msg-salvo").classList.add("sucesso");
  } catch (err) {
    console.error("[controller.js] Erro ao salvar:", err);
    document.getElementById("msg-salvo").textContent = "❌ Erro ao salvar. Veja o Console.";
  }
}