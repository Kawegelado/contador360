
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

// Protege textos digitados pelo usuário
function escaparHTML(texto) {
    return String(texto).replace(/[&<>"']/g, caractere => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#039;"
    })[caractere]);
}

// Converte data para horário local
function converterData(valor) {
    const [ano, mes, dia] = valor.split("-").map(Number);
    return new Date(ano, mes - 1, dia);
}

// Formata data
function formatarData(data) {
    return data.toLocaleDateString("pt-BR");
}

// Calcula diferença em dias sem problemas de horário de verão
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

// Adiciona meses mantendo o dia quando possível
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

// Calcula anos, meses e dias completos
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

// Calcula dias úteis descontando fins de semana e feriados
function calcularDiasUteis(inicio, fim) {
    let quantidade = 0;
    let data = new Date(inicio);

    // Não conta o dia inicial
    data.setDate(data.getDate() + 1);

    while (data <= fim) {
        const diaSemana = data.getDay();

        const dataFormatada =
            data.getFullYear() + "-" +
            String(data.getMonth() + 1).padStart(2, "0") + "-" +
            String(data.getDate()).padStart(2, "0");

        const ehFeriado = feriados.includes(dataFormatada);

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

// Calcula a contagem regressiva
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

// Atualiza o texto do botão principal
function atualizarBotaoCalculo() {
    const botao = document.querySelector(".calculadora button");

    if (botao) {
        botao.textContent = idEmEdicao !== null
            ? "Salvar alterações"
            : "Calcular dias";
    }
}

// Função principal de cálculo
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

    // Resultados
    const diasCorridos = diferencaEmDias(inicio, fim);
    const diasUteis = calcularDiasUteis(inicio, fim);

    const semanas = Math.floor(diasCorridos / 7);
    const diasRestantes = diasCorridos % 7;

    const periodo = calcularPeriodo(inicio, fim);

    const titulo = nome || "Minha contagem";

    // Exibe os resultados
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

    // Cria ou atualiza o registro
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

        // Mantém as 20 contagens mais recentes
        historico = historico.slice(0, 20);

        window.resultadoAtual = registro;
    }

    // Atualiza o resultado atual
    if (idEmEdicao === null) {
        const registroAtualizado = historico.find(
            item =>
                item.inicio === valorInicio &&
                item.fim === valorFim &&
                item.nome === titulo
        );

        if (registroAtualizado) {
            window.resultadoAtual = registroAtualizado;
        }
    }

    salvarHistorico();
    mostrarHistorico();
}

// Limpa os campos sem apagar o histórico
function limparCampos() {
    document.getElementById("nome").value = "";
    document.getElementById("dataInicio").value = "";
    document.getElementById("dataFim").value = "";

    document.getElementById("resultado").innerHTML = "";

    idEmEdicao = null;
    window.resultadoAtual = null;

    atualizarBotaoCalculo();
}

// Salva o histórico
function salvarHistorico() {
    localStorage.setItem(
        "contador360_historico",
        JSON.stringify(historico)
    );
}

// Exibe o histórico e aplica a pesquisa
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

// Pesquisa contagens pelo nome
function filtrarHistorico() {
    mostrarHistorico();
}

// Carrega uma contagem para edição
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

// Exclui uma contagem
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

// Limpa todo o histórico com confirmação
function limparHistorico() {
    if (historico.length === 0) {
        alert("O histórico já está vazio.");
        return;
    }

    const confirmacao = confirm(
        "Tem certeza de que deseja apagar todo o histórico? Essa ação não poderá ser desfeita."
    );

    if (!confirmacao) {
        return;
    }

    historico = [];
    idEmEdicao = null;
    window.resultadoAtual = null;

    salvarHistorico();
    atualizarBotaoCalculo();
    mostrarHistorico();

    alert("Histórico apagado com sucesso!");
}

// Compartilha o resultado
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

// Adiciona um feriado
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

// Exibe os feriados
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

// Remove um feriado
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

// Inicialização
document.addEventListener("DOMContentLoaded", function() {
    mostrarHistorico();
    mostrarFeriados();
    atualizarBotaoCalculo();

    // Recupera cálculo recebido por link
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
