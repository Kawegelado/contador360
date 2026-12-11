
// CONTADOR360

// Carrega o histórico salvo no navegador
let historico = JSON.parse(
   let feriados = JSON.parse(
    localStorage.getItem("contador360_feriados")
) || [];
    localStorage.getItem("contador360_historico")
) || [];

// Converte uma data em horário local
function converterData(valor) {
    const [ano, mes, dia] = valor.split("-").map(Number);
    return new Date(ano, mes - 1, dia);
}

// Formata uma data para exibição
function formatarData(data) {
    return data.toLocaleDateString("pt-BR");
}

// Calcula os dias úteis, de segunda a sexta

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

        const ehFeriado = feriados.includes(dataFormatada);

        if (diaSemana !== 0 && diaSemana !== 6 && !ehFeriado) {
            quantidade++;
        }

        data.setDate(data.getDate() + 1);
    }

    return quantidade;
}


    // Não conta o dia inicial
    data.setDate(data.getDate() + 1);

    while (data <= fim) {
        const diaSemana = data.getDay();

        if (diaSemana !== 0 && diaSemana !== 6) {
            quantidade++;
        }

        data.setDate(data.getDate() + 1);
    }

    return quantidade;
}

// Função principal
function calcularDias() {
    const nome = document.getElementById("nome").value.trim();
    const valorInicio = document.getElementById("dataInicio").value;
    const valorFim = document.getElementById("dataFim").value;
    const resultado = document.getElementById("resultado");

    if (!valorInicio || !valorFim) {
        alert("Por favor, informe as duas datas.");
        return;
    }

    const inicio = converterData(valorInicio);
    const fim = converterData(valorFim);

    if (fim < inicio) {
        alert("A data final não pode ser anterior à data inicial.");
        return;
    }

    const diferenca = Math.round(
        (fim - inicio) / (1000 * 60 * 60 * 24)
    );

    const diasCorridos = diferenca;
    const diasUteis = calcularDiasUteis(inicio, fim);

    const titulo = nome || "Minha contagem";

    resultado.innerHTML = `
        <h3>${titulo}</h3>
        <p>Data inicial: ${formatarData(inicio)}</p>
        <p>Data final: ${formatarData(fim)}</p>
        <hr>
        <p>📅 Dias corridos: ${diasCorridos}</p>
        <p>💼 Dias úteis: ${diasUteis}</p>
        <button onclick="compartilharResultado()">
            Compartilhar resultado
        </button>
    `;

    const registro = {
        id: Date.now(),
        nome: titulo,
        inicio: valorInicio,
        fim: valorFim,
        corridos: diasCorridos,
        uteis: diasUteis
    };

    historico.unshift(registro);

    // Mantém somente as 20 contagens mais recentes
    historico = historico.slice(0, 20);

    salvarHistorico();
    mostrarHistorico();

    // Guarda o resultado atual para compartilhamento
    window.resultadoAtual = registro;
}

// Salva o histórico no navegador
function salvarHistorico() {
    localStorage.setItem(
        "contador360_historico",
        JSON.stringify(historico)
    );
}

// Exibe o histórico
function mostrarHistorico() {
    const lista = document.getElementById("listaHistorico");

    if (historico.length === 0) {
        lista.innerHTML = "<p>Nenhuma contagem salva ainda.</p>";
        return;
    }

    lista.innerHTML = historico.map(item => `
        <div class="item-historico">
            <strong>${item.nome}</strong>
            <p>Dias corridos: ${item.corridos}</p>
            <p>Dias úteis: ${item.uteis}</p>
            <p>De ${formatarData(converterData(item.inicio))}
            até ${formatarData(converterData(item.fim))}</p>
            <button onclick="excluirHistorico(${item.id})">
                Excluir
            </button>
        </div>
    `).join("");
}

// Exclui uma contagem
function excluirHistorico(id) {
    historico = historico.filter(item => item.id !== id);
    salvarHistorico();
    mostrarHistorico();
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

// Carrega o histórico ao abrir o site
document.addEventListener("DOMContentLoaded", function() {
    mostrarHistorico();

    // Recupera um cálculo recebido por link
    const parametros = new URLSearchParams(window.location.search);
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

function adicionarFeriado() {
    const campo = document.getElementById("feriado");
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
    feriados = feriados.filter(item => item !== data);

    localStorage.setItem(
        "contador360_feriados",
        JSON.stringify(feriados)
    );

    mostrarFeriados();
}

