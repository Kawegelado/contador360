
// ========================================
// CONTADOR360 - VERSÃO APRIMORADA
// ========================================

// Carrega o histórico e os feriados salvos
let historico = JSON.parse(
    localStorage.getItem("contador360_historico") || "[]"
);

let feriados = JSON.parse(
    localStorage.getItem("contador360_feriados") || "[]"
);

let idEmEdicao = null;

window.resultadoAtual = null;

// ========================================
// PROTEÇÃO E FORMATAÇÃO
// ========================================

function escaparHTML(texto) {
    return String(texto).replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caractere]);
}

function converterData(valor) {
    const [ano, mes, dia] = valor.split("-").map(Number);
    return new Date(ano, mes - 1, dia);
}

function formatarData(data) {
    return data.toLocaleDateString("pt-BR");
}

function diferencaEmDias(inicio, fim) {
    const inicioUTC = Date.UTC(
        inicio.getFullYear(),
        inicio.getMonth(),
        inicio.getDate()
    );

    const fimUTC = Date.UTC(
        fim.getFullYear(),
        fim.getMonth(),
        fim.getDate()
    );

    return Math.round((fimUTC - inicioUTC) / 86400000);
}

// ========================================
// CÁLCULO DE PERÍODOS
// ========================================

function adicionarMeses(data, quantidade) {
    const resultado = new Date(
        data.getFullYear(),
        data.getMonth() + quantidade,
        1
    );

    const ultimoDia = new Date(
        resultado.getFullYear(),
        resultado.getMonth() + 1,
        0
    ).getDate();

    resultado.setDate(
        Math.min(data.getDate(), ultimoDia)
    );

    return resultado;
}

function calcularPeriodo(inicio, fim) {
    let anos = 0;
    let meses = 0;

    while (
        adicionarMeses(inicio, (anos + 1) * 12) <= fim
    ) {
        anos++;
    }

    while (
        adicionarMeses(inicio, anos * 12 + meses + 1) <= fim
    ) {
        meses++;
    }

    const dataBase = adicionarMeses(
        inicio,
        anos * 12 + meses
    );

    const dias = diferencaEmDias(dataBase, fim);

    return { anos, meses, dias };
}

// ========================================
// FERIADOS NACIONAIS AUTOMÁTICOS
// ========================================

function calcularPascoa(ano) {
    const a = ano % 19;
    const b = Math.floor(ano / 100);
    const c = ano % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);

    const mes = Math.floor((h + l - 7 * m + 114) / 31);
    const dia = ((h + l - 7 * m + 114) % 31) + 1;

    return new Date(ano, mes - 1, dia);
}

function obterFeriadosNacionais(ano) {
    const datas = [
        `${ano}-01-01`,
        `${ano}-04-21`,
        `${ano}-05-01`,
        `${ano}-09-07`,
        `${ano}-10-12`,
        `${ano}-11-02`,
        `${ano}-11-15`,
        `${ano}-11-20`,
        `${ano}-12-25`
    ];

    const pascoa = calcularPascoa(ano);

    const sextaSanta = new Date(
        ano,
        pascoa.getMonth(),
        pascoa.getDate() - 2
    );

    const dataSextaSanta =
        ano + "-" +
        String(sextaSanta.getMonth() + 1).padStart(2, "0") + "-" +
        String(sextaSanta.getDate()).padStart(2, "0");

    datas.push(dataSextaSanta);

    return datas.sort();
}

// ========================================
// EXIBIR LISTA DE FERIADOS NACIONAIS
// ========================================

function mostrarFeriadosNacionais() {
    const campoAno = document.getElementById("anoFeriados");
    const lista = document.getElementById("listaFeriadosNacionais");

    if (!campoAno || !lista) return;

    const ano = Number(campoAno.value);

    if (!ano) return;

    const feriadosDoAno = obterFeriadosNacionais(ano);

    const nomesFeriados = {
        "01-01": "Confraternização Universal",
        "04-21": "Tiradentes",
        "05-01": "Dia do Trabalho",
        "09-07": "Independência do Brasil",
        "10-12": "Nossa Senhora Aparecida",
        "11-02": "Finados",
        "11-15": "Proclamação da República",
        "11-20": "Dia Nacional de Zumbi e da Consciência Negra",
        "12-25": "Natal"
    };

    lista.innerHTML = `
        <div class="lista-feriados-nacionais">
            ${feriadosDoAno.map(data => {
                const dataObjeto = converterData(data);
                const mesDia = data.substring(5);
                const nome = nomesFeriados[mesDia] || "Sexta-feira Santa";

                return `
                    <div class="feriado-item">
                        <strong>${formatarData(dataObjeto)}</strong>
                        <span>${nome}</span>
                    </div>
                `;
            }).join("")}
        </div>
    `;
}

function carregarAnosFeriados() {
    const campoAno = document.getElementById("anoFeriados");

    if (!campoAno) return;

    const anoAtual = new Date().getFullYear();

    campoAno.innerHTML = "";

    for (
        let ano = anoAtual - 2;
        ano <= anoAtual + 5;
        ano++
    ) {
        const opcao = document.createElement("option");

        opcao.value = ano;
        opcao.textContent = ano;

        campoAno.appendChild(opcao);
    }

    campoAno.value = anoAtual;

    mostrarFeriadosNacionais();
}

// ========================================
// CÁLCULO DE DIAS ÚTEIS
// ========================================

function calcularDiasUteis(inicio, fim) {
    let quantidade = 0;
    let data = new Date(inicio);

    data.setDate(data.getDate() + 1);

    while (data <= fim) {
        const diaSemana = data.getDay();

        const dataFormatada =
            data.getFullYear() + "-" +
            String(data.getMonth() + 1).padStart(2, "0") + "-" +
            String(data.getDate()).padStart(2, "0");

        const ehFeriado =
            feriados.includes(dataFormatada) ||
            obterFeriadosNacionais(data.getFullYear()).includes(dataFormatada);

        if (
            diaSemana !== 0 &&
            diaSemana !== 6 &&
            !ehFeriado
        ) {
            quantidade++;
        }

        data.setDate(data.getDate() + 1);
    }

    return quantidade;
}

// ========================================
// CONTAGEM REGRESSIVA
// ========================================

function calcularContagemRegressiva(fim) {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);

    const diferenca = diferencaEmDias(hoje, fim);

    if (diferenca > 0) {
        return `⏳ Faltam ${diferenca} dia(s) para a data final.`;
    }

    if (diferenca === 0) {
        return "🎯 A data final é hoje!";
    }

    return `A data final passou há ${Math.abs(diferenca)} dia(s).`;
}

// ========================================
// BOTÃO DE CÁLCULO
// ========================================

function atualizarBotaoCalculo() {
    const botao = document.querySelector(".calculadora button");

    if (botao) {
        botao.textContent = idEmEdicao !== null
            ? "Salvar alterações"
            : "Calcular dias";
    }
}

// ========================================
// FUNÇÃO PRINCIPAL DE CÁLCULO
// ========================================

function calcularDias() {
    const campoNome = document.getElementById("nome");
    const valorInicio = document.getElementById("dataInicio").value;
    const valorFim = document.getElementById("dataFim").value;
    const resultado = document.getElementById("resultado");

    const nome = campoNome.value.trim();

    if (!valorInicio || !valorFim) {
        alert("Por favor, informe as duas datas.");
        return;
    }

    const inicio = converterData(valorInicio);
    const fim = converterData(valorFim);

    if (
        isNaN(inicio.getTime()) ||
        isNaN(fim.getTime())
    ) {
        alert("Informe datas válidas.");
        return;
    }

    if (fim < inicio) {
        alert("A data final não pode ser anterior à data inicial.");
        return;
    }

    const diasCorridos = diferencaEmDias(inicio, fim);
    const diasUteis = calcularDiasUteis(inicio, fim);

    const semanas = Math.floor(diasCorridos / 7);
    const diasRestantes = diasCorridos % 7;

    const periodo = calcularPeriodo(inicio, fim);

    const titulo = nome || "Minha contagem";

    resultado.innerHTML = `
        <h3>${escaparHTML(titulo)}</h3>

        <p>📅 Data inicial: ${formatarData(inicio)}</p>
        <p>📅 Data final: ${formatarData(fim)}</p>

        <hr>

        <p>📆 Dias corridos: ${diasCorridos}</p>
        <p>💼 Dias úteis: ${diasUteis}</p>
        <p>🗓️ Semanas completas: ${semanas}</p>
        <p>📌 Dias restantes da semana: ${diasRestantes}</p>

        <hr>

        <p>⏱️ Período completo:</p>
        <p>
            ${periodo.anos} ano(s),
            ${periodo.meses} mês(es) e
            ${periodo.dias} dia(s)
        </p>

        <p>${calcularContagemRegressiva(fim)}</p>

        <button onclick="compartilharResultado()">
            Compartilhar resultado
        </button>

        <button onclick="limparCampos()">
            Nova contagem
        </button>
    `;

    if (idEmEdicao !== null) {
        const indice = historico.findIndex(
            item => item.id === idEmEdicao
        );

        if (indice !== -1) {
            historico[indice] = {
                id: idEmEdicao,
                nome: titulo,
                inicio: valorInicio,
                fim: valorFim,
                corridos: diasCorridos,
                uteis: diasUteis
            };

            window.resultadoAtual = historico[indice];
        }

        idEmEdicao = null;
        atualizarBotaoCalculo();

    } else {
        const registro = {
            id: Date.now(),
            nome: titulo,
            inicio: valorInicio,
            fim: valorFim,
            corridos: diasCorridos,
            uteis: diasUteis
        };

        historico.unshift(registro);
        historico = historico.slice(0, 20);

        window.resultadoAtual = registro;
    }

    salvarHistorico();
    mostrarHistorico();
}

// ========================================
// LIMPAR CAMPOS
// ========================================

function limparCampos() {
    document.getElementById("nome").value = "";
    document.getElementById("dataInicio").value = "";
    document.getElementById("dataFim").value = "";

    document.getElementById("resultado").innerHTML = "";

    idEmEdicao = null;
    window.resultadoAtual = null;

    atualizarBotaoCalculo();
}

// ========================================
// HISTÓRICO
// ========================================

function salvarHistorico() {
    localStorage.setItem(
        "contador360_historico",
        JSON.stringify(historico)
    );
}

function mostrarHistorico() {
    const lista = document.getElementById("listaHistorico");

    if (!lista) return;

    if (historico.length === 0) {
        lista.innerHTML = "<p>Nenhuma contagem salva ainda.</p>";
        return;
    }

    const campoPesquisa = document.getElementById("pesquisaHistorico");

    const pesquisa = campoPesquisa
        ? campoPesquisa.value.trim().toLowerCase()
        : "";

    const historicoFiltrado = historico.filter(item =>
        String(item.nome).toLowerCase().includes(pesquisa)
    );

    if (historicoFiltrado.length === 0) {
        lista.innerHTML = "<p>Nenhuma contagem encontrada.</p>";
        return;
    }

    lista.innerHTML = historicoFiltrado.map(item => `
        <div class="item-historico">
            <strong>${escaparHTML(item.nome)}</strong>

            <p>Dias corridos: ${item.corridos}</p>
            <p>Dias úteis: ${item.uteis}</p>

            <p>
                De ${formatarData(converterData(item.inicio))}
                até ${formatarData(converterData(item.fim))}
            </p>

            <button onclick="editarHistorico(${item.id})">
                Editar
            </button>

            <button onclick="excluirHistorico(${item.id})">
                Excluir
            </button>
        </div>
    `).join("");
}

function filtrarHistorico() {
    mostrarHistorico();
}

function editarHistorico(id) {
    const item = historico.find(
        registro => registro.id === Number(id)
    );

    if (!item) {
        alert("Contagem não encontrada.");
        return;
    }

    document.getElementById("nome").value =
        item.nome === "Minha contagem" ? "" : item.nome;

    document.getElementById("dataInicio").value = item.inicio;
    document.getElementById("dataFim").value = item.fim;

    idEmEdicao = item.id;

    atualizarBotaoCalculo();

    document.getElementById("resultado").innerHTML = `
        <p>Você está editando: <strong>${escaparHTML(item.nome)}</strong></p>
        <p>Altere os campos e clique em "Salvar alterações".</p>
    `;

    document.querySelector(".calculadora").scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

function excluirHistorico(id) {
    const idNumerico = Number(id);

    historico = historico.filter(
        item => item.id !== idNumerico
    );

    if (idEmEdicao === idNumerico) {
        limparCampos();
    }

    if (
        window.resultadoAtual &&
        window.resultadoAtual.id === idNumerico
    ) {
        window.resultadoAtual = null;
    }

    salvarHistorico();
    mostrarHistorico();
}

function limparHistorico() {
    if (historico.length === 0) {
        alert("O histórico já está vazio.");
        return;
    }

    const confirmacao = confirm(
        "Tem certeza de que deseja apagar todo o histórico? Essa ação não poderá ser desfeita."
    );

    if (!confirmacao) return;

    historico = [];
    idEmEdicao = null;
    window.resultadoAtual = null;

    salvarHistorico();
    atualizarBotaoCalculo();
    mostrarHistorico();

    alert("Histórico apagado com sucesso!");
}

// ========================================
// COMPARTILHAMENTO
// ========================================

async function compartilharResultado() {
    const item = window.resultadoAtual;

    if (!item) {
        alert("Faça um cálculo antes de compartilhar.");
        return;
    }

    const texto = `${item.nome}
Dias corridos: ${item.corridos}
Dias úteis: ${item.uteis}`;

    const link = new URL(window.location.href);

    link.searchParams.set("inicio", item.inicio);
    link.searchParams.set("fim", item.fim);
    link.searchParams.set("nome", item.nome);

    try {
        if (navigator.share) {
            await navigator.share({
                title: "Contador360",
                text: texto,
                url: link.href
            });
        } else {
            await navigator.clipboard.writeText(
                texto + "\n" + link.href
            );

            alert("Resultado e link copiados!");
        }
    } catch (erro) {
        if (erro.name !== "AbortError") {
            alert("Não foi possível compartilhar neste momento.");
        }
    }
}

// ========================================
// FERIADOS MANUAIS
// ========================================

function adicionarFeriado() {
    const campo = document.getElementById("feriado");

    if (!campo) return;

    const data = campo.value;

    if (!data) {
        alert("Selecione uma data para o feriado.");
        return;
    }

    if (feriados.includes(data)) {
        alert("Este feriado já foi adicionado.");
        return;
    }

    feriados.push(data);

    localStorage.setItem(
        "contador360_feriados",
        JSON.stringify(feriados)
    );

    campo.value = "";

    mostrarFeriados();
}

function mostrarFeriados() {
    const lista = document.getElementById("listaFeriados");

    if (!lista) return;

    lista.innerHTML = feriados.map(data => `
        <div class="feriado-item">
            <span>${formatarData(converterData(data))}</span>

            <button onclick="removerFeriado('${data}')">
                Remover
            </button>
        </div>
    `).join("");
}

function removerFeriado(data) {
    feriados = feriados.filter(
        item => item !== data
    );

    localStorage.setItem(
        "contador360_feriados",
        JSON.stringify(feriados)
    );

    mostrarFeriados();
}

// ========================================
// TEMA CLARO E ESCURO
// ========================================

function aplicarTema(tema) {
    document.body.setAttribute("data-tema", tema);

    const botao = document.getElementById("botaoTema");

    if (botao) {
        if (tema === "escuro") {
            botao.textContent = "☀️ Tema claro";
            botao.setAttribute("aria-label", "Ativar tema claro");
        } else {
            botao.textContent = "🌙 Tema escuro";
            botao.setAttribute("aria-label", "Ativar tema escuro");
        }
    }

    localStorage.setItem("contador360_tema", tema);
}

function alternarTema() {
    const temaAtual =
        document.body.getAttribute("data-tema") || "claro";

    const novoTema =
        temaAtual === "escuro" ? "claro" : "escuro";

    aplicarTema(novoTema);
}

function carregarTema() {
    const temaSalvo =
        localStorage.getItem("contador360_tema") || "claro";

    aplicarTema(temaSalvo);
}

// ========================================
// VOLTAR AO TOPO
// ========================================

function voltarAoTopo() {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

// ========================================
// INICIALIZAÇÃO
// ========================================

document.addEventListener("DOMContentLoaded", () => {

    carregarTema();
    mostrarHistorico();
    mostrarFeriados();
    carregarAnosFeriados();
    atualizarBotaoCalculo();

    const botaoTopo = document.getElementById("voltarTopo");

    window.addEventListener("scroll", () => {
        if (botaoTopo) {
            botaoTopo.style.display =
                window.scrollY > 300 ? "block" : "none";
        }
    });

    const parametros = new URLSearchParams(
        window.location.search
    );

    const inicio = parametros.get("inicio");
    const fim = parametros.get("fim");
    const nome = parametros.get("nome");

    if (inicio && fim) {
        document.getElementById("dataInicio").value = inicio;
        document.getElementById("dataFim").value = fim;

        if (nome) {
            document.getElementById("nome").value = nome;
        }

        calcularDias();
    }

});
