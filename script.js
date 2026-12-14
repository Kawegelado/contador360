
// ========================================
// CONTADOR360 - VERSÃO CORRIGIDA
// ========================================

// ========================================
// CARREGAMENTO DOS DADOS
// ========================================

function carregarDados(chave) {
    try {
        const dados = JSON.parse(
            localStorage.getItem(chave) || "[]"
        );

        return Array.isArray(dados) ? dados : [];
    } catch (erro) {
        return [];
    }
}

let historico = carregarDados("contador360_historico");
let feriados = carregarDados("contador360_feriados");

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

function obterFeriadosNacionais(ano) {
    return [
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
}

// ========================================
// EXIBIR FERIADOS NACIONAIS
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
                const nome = nomesFeriados[mesDia] || "Feriado nacional";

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

    // Não conta o dia inicial.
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
    const campoInicio = document.getElementById("dataInicio");
    const campoFim = document.getElementById("dataFim");
    const resultado = document.getElementById("resultado");

    if (!campoNome || !campoInicio || !campoFim || !resultado) {
        return;
    }

    const valorInicio = campoInicio.value;
    const valorFim = campoFim.value;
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

        <button type="button" onclick="compartilharResultado()">
            Compartilhar resultado
        </button>

        <button type="button" onclick="limparCampos()">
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
    try {
        localStorage.setItem(
            "contador360_historico",
            JSON.stringify(historico)
        );
    } catch (erro) {
        alert("Não foi possível salvar o histórico no navegador.");
    }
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

            <button type="button" onclick="editarHistorico(${Number(item.id)})">
                Editar
            </button>

            <button type="button" onclick="excluirHistorico(${Number(item.id)})">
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

    const confirmacao = confirm(
        "Tem certeza de que deseja excluir esta contagem?"
    );

    if (!confirmacao) return;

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
// EXPORTAR HISTÓRICO CSV
// ========================================

function exportarHistorico() {
    if (historico.length === 0) {
        alert("Não há contagens no histórico para exportar.");
        return;
    }

    function prepararCampoCSV(valor) {
        const texto = String(valor ?? "").replace(/"/g, '""');
        return `"${texto}"`;
    }

    const linhas = [
        [
            "Nome da contagem",
            "Data inicial",
            "Data final",
            "Dias corridos",
            "Dias úteis"
        ],
        ...historico.map(item => [
            item.nome || "Minha contagem",
            formatarData(converterData(item.inicio)),
            formatarData(converterData(item.fim)),
            item.corridos ?? "",
            item.uteis ?? ""
        ])
    ];

    const conteudoCSV = "\uFEFF" + linhas
        .map(linha => linha.map(prepararCampoCSV).join(";"))
        .join("\r\n");

    const arquivo = new Blob(
        [conteudoCSV],
        { type: "text/csv;charset=utf-8;" }
    );

    const url = URL.createObjectURL(arquivo);
    const link = document.createElement("a");

    const hoje = new Date();

    const dataArquivo =
        hoje.getFullYear() + "-" +
        String(hoje.getMonth() + 1).padStart(2, "0") + "-" +
        String(hoje.getDate()).padStart(2, "0");

    link.href = url;
    link.download = `contador360_historico_${dataArquivo}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setTimeout(() => URL.revokeObjectURL(url), 1000);

    alert("Histórico exportado com sucesso!");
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
        } else if (
            navigator.clipboard &&
            navigator.clipboard.writeText
        ) {
            await navigator.clipboard.writeText(
                texto + "\n" + link.href
            );

            alert("Resultado e link copiados!");
        } else {
            prompt("Copie o resultado abaixo:", texto + "\n" + link.href);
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

    try {
        localStorage.setItem(
            "contador360_feriados",
            JSON.stringify(feriados)
        );
    } catch (erro) {
        feriados.pop();
        alert("Não foi possível salvar o feriado.");
        return;
    }

    campo.value = "";

    mostrarFeriados();
}

function mostrarFeriados() {
    const lista = document.getElementById("listaFeriados");

    if (!lista) return;

    if (feriados.length === 0) {
        lista.innerHTML = "<p>Nenhum feriado personalizado cadastrado.</p>";
        return;
    }

    lista.innerHTML = feriados.map(data => `
        <div class="feriado-item">
            <span>${formatarData(converterData(data))}</span>

            <button type="button" onclick="removerFeriado('${data}')">
                Remover
            </button>
        </div>
    `).join("");
}

function removerFeriado(data) {
    feriados = feriados.filter(
        item => item !== data
    );

    try {
        localStorage.setItem(
            "contador360_feriados",
            JSON.stringify(feriados)
        );
    } catch (erro) {
        alert("Não foi possível atualizar os feriados.");
        return;
    }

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

    try {
        localStorage.setItem("contador360_tema", tema);
    } catch (erro) {
        console.warn("Não foi possível salvar o tema.", erro);
    }
}

function alternarTema() {
    const temaAtual =
        document.body.getAttribute("data-tema") || "claro";

    const novoTema =
        temaAtual === "escuro" ? "claro" : "escuro";

    aplicarTema(novoTema);
}

function carregarTema() {
    let temaSalvo = "claro";

    try {
        temaSalvo =
            localStorage.getItem("contador360_tema") || "claro";
    } catch (erro) {
        console.warn("Não foi possível carregar o tema.", erro);
    }

    aplicarTema(
        temaSalvo === "escuro" ? "escuro" : "claro"
    );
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

    if (botaoTopo) {
        botaoTopo.style.display = "none";
    }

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

// ========================================
// IMPORTAR HISTÓRICO CSV
// ========================================

function importarHistorico(event) {
    const campoArquivo = event.target;
    const arquivo = campoArquivo.files[0];

    if (!arquivo) return;

    if (!arquivo.name.toLowerCase().endsWith(".csv")) {
        alert("Selecione um arquivo CSV válido.");
        campoArquivo.value = "";
        return;
    }

    const leitor = new FileReader();

    leitor.onload = function (e) {
        try {
            const conteudo = String(e.target.result)
                .replace(/^\uFEFF/, "");

            const linhas = [];
            let linha = [];
            let campo = "";
            let aspas = false;

            for (let i = 0; i < conteudo.length; i++) {
                const caractere = conteudo[i];

                if (caractere === '"') {
                    if (aspas && conteudo[i + 1] === '"') {
                        campo += '"';
                        i++;
                    } else {
                        aspas = !aspas;
                    }
                } else if (caractere === ";" && !aspas) {
                    linha.push(campo);
                    campo = "";
                } else if (
                    (caractere === "\n" || caractere === "\r") &&
                    !aspas
                ) {
                    linha.push(campo);
                    campo = "";

                    if (linha.some(valor => valor.trim() !== "")) {
                        linhas.push(linha);
                    }

                    linha = [];

                    if (
                        caractere === "\r" &&
                        conteudo[i + 1] === "\n"
                    ) {
                        i++;
                    }
                } else {
                    campo += caractere;
                }
            }

            if (aspas) {
                throw new Error("O arquivo CSV possui aspas sem fechamento.");
            }

            linha.push(campo);

            if (linha.some(valor => valor.trim() !== "")) {
                linhas.push(linha);
            }

            if (linhas.length < 2) {
                throw new Error("O arquivo não possui contagens.");
            }

            const cabecalho = linhas[0].map(valor =>
                valor.trim().toLowerCase()
            );

            const colunas = [
                "nome da contagem",
                "data inicial",
                "data final",
                "dias corridos",
                "dias úteis"
            ];

            const indices = colunas.map(nome =>
                cabecalho.indexOf(nome)
            );

            if (indices.some(indice => indice === -1)) {
                throw new Error(
                    "O arquivo não possui o formato do Contador360."
                );
            }

            function converterDataCSV(valor) {
                const partes = valor.trim().split("/");

                if (partes.length !== 3) return null;

                const [dia, mes, ano] = partes.map(Number);

                if (
                    !Number.isInteger(dia) ||
                    !Number.isInteger(mes) ||
                    !Number.isInteger(ano) ||
                    ano < 1000 ||
                    mes < 1 ||
                    mes > 12
                ) {
                    return null;
                }

                const data = new Date(ano, mes - 1, dia);

                if (
                    data.getFullYear() !== ano ||
                    data.getMonth() !== mes - 1 ||
                    data.getDate() !== dia
                ) {
                    return null;
                }

                return (
                    ano + "-" +
                    String(mes).padStart(2, "0") + "-" +
                    String(dia).padStart(2, "0")
                );
            }

            const importados = [];

            for (let i = 1; i < linhas.length; i++) {
                const registro = linhas[i];

                const nome = registro[indices[0]]?.trim();
                const inicio = converterDataCSV(
                    registro[indices[1]] || ""
                );
                const fim = converterDataCSV(
                    registro[indices[2]] || ""
                );

                if (!inicio || !fim) {
                    throw new Error(
                        "Existe uma data inválida na linha " + (i + 1) + "."
                    );
                }

                const dataInicio = converterData(inicio);
                const dataFim = converterData(fim);

                if (dataFim < dataInicio) {
                    throw new Error(
                        "A data final é anterior à inicial na linha " +
                        (i + 1) + "."
                    );
                }

                importados.push({
                    id: Date.now() + i,
                    nome: nome || "Minha contagem",
                    inicio,
                    fim,
                    corridos: diferencaEmDias(dataInicio, dataFim),
                    uteis: calcularDiasUteis(dataInicio, dataFim)
                });
            }

            // ========================================
            // REMOVER DUPLICATAS DA IMPORTAÇÃO
            // ========================================

            function chaveRegistro(item) {
                return [
                    String(item.nome).trim().toLowerCase(),
                    item.inicio,
                    item.fim
                ].join("|");
            }

            const chavesExistentes = new Set(
                historico.map(chaveRegistro)
            );

            const chavesNovos = new Set();
            const novosUnicos = [];

            importados.forEach(item => {
                const chave = chaveRegistro(item);

                if (
                    !chavesExistentes.has(chave) &&
                    !chavesNovos.has(chave)
                ) {
                    novosUnicos.push(item);
                    chavesNovos.add(chave);
                }
            });

            // Novos registros aparecem primeiro.
            // O histórico continua limitado a 20 registros.

            const historicoAnterior = [...historico];

            historico = [
                ...novosUnicos,
                ...historicoAnterior
            ].slice(0, 20);

            // Conta somente os registros novos que
            // realmente permaneceram no histórico.

            const adicionados = historico.filter(item =>
                chavesNovos.has(chaveRegistro(item))
            ).length;

            salvarHistorico();
            mostrarHistorico();

            alert(
                "Importação concluída!\n\n" +
                importados.length + " contagem(ns) encontrada(s).\n" +
                adicionados + " nova(s) contagem(ns) adicionada(s).\n\n" +
                "O histórico permite até 20 contagens."
            );

        } catch (erro) {
            alert(
                "Não foi possível importar o arquivo:\n" +
                erro.message
            );
        }

        campoArquivo.value = "";
    };

    leitor.onerror = function () {
        alert("Erro ao ler o arquivo selecionado.");
        campoArquivo.value = "";
    };

    leitor.readAsText(arquivo, "UTF-8");
}
