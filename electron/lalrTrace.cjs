
function normalizarSimbolo(simbolo) {

    if (
        simbolo === "end of file" ||
        simbolo === "$end"
    ) {
        return "$";
    }

    return simbolo;
}

function extrairAcoesLALR(trace, resultado) {

    const linhas = trace.split(/\r?\n/);

    const tokens =
        resultado.analiseLexica.tokens.map(
            token => token.tipo
        );

    tokens.push("$");

    const passos = [];

    let pilha = ["0"];

    let cursorEntrada = 0;

    let pendente = null;

    let reducao = null;

    let estadosEsperados = null;

    let aviso = null;

    const MAX_PASSOS = 10000;

    function registrar(dados) {

        if (passos.length >= MAX_PASSOS) {

            aviso = "Limite de ações atingido.";

            return;
        }

        passos.push({

            passo: passos.length + 1,

            ...dados
        });
    }

    function criarAcao(tipo, acao) {

        return {

            tipo,

            acao,

            pilha: [...pilha],

            indiceEntrada: cursorEntrada,

            goto: null,

            producao: null,

            descricao: ""
        };
    }

    function registrarDeslocamento(estado) {

        const simbolo = pendente.simbolo;

        const passo = criarAcao(
            "DESLOCAMENTO",
            `e${estado}`
        );

        passo.descricao =
            `Deslocar ${simbolo} para o estado ${estado}.`;

        registrar(passo);

        pilha.push(
            simbolo,
            String(estado)
        );

        cursorEntrada++;

        pendente = null;
    }

    function registrarReducao(estado) {

        const passo = criarAcao(

            "REDUCAO",

            `R${reducao.regra}`
        );

        const ladoDireito =
            reducao.rhs.length > 0
                ? reducao.rhs.join(" ")
                : "ε";

        passo.producao =
            `${reducao.lhs} → ${ladoDireito}`;

        passo.goto = estado;

        passo.descricao =
            `Reduzir pela produção ${reducao.regra} ` +
            `e realizar GOTO para o estado ${estado}.`;

        const quantidadeRemover =
            reducao.rhs.length * 2;

        if (
            quantidadeRemover >
            pilha.length - 1
        ) {

            throw new Error(
                "Redução incompatível com a pilha."
            );
        }

        registrar(passo);

        if (quantidadeRemover > 0) {

            pilha.splice(
                pilha.length - quantidadeRemover,
                quantidadeRemover
            );
        }

        pilha.push(

            reducao.lhs,

            String(estado)
        );

        reducao = null;
    }

    try {

        for (const linhaOriginal of linhas) {

            const linha = linhaOriginal.trim();

            let match;

            // Ignora verificações exploratórias.

            if (linha.startsWith("LAC:")) {
                continue;
            }

            // Ignora a limpeza final da pilha.

            if (
                linha.startsWith("Cleanup:") ||
                linha.startsWith("Error: popping") ||
                linha.startsWith("Error: discarding")
            ) {
                break;
            }

            // Deslocamento real.

            match = linha.match(
                /^Shifting token (.+?) \(/ 
            );

            if (match) {

                pendente = {

                    simbolo:
                        normalizarSimbolo(match[1])
                };

                continue;
            }

            // Início de uma redução real.

            match = linha.match(
                /^Reducing stack by rule (\d+)/
            );

            if (match) {

                reducao = {

                    regra: Number(match[1]),

                    lhs: null,

                    rhs: []
                };

                continue;
            }

            // Símbolos do lado direito da produção.

            match = linha.match(
                /^\$\d+ = (?:token|nterm) (.+?) \(/
            );

            /*
             * A expressão acima deve ficar em uma
             * única linha, conforme a versão abaixo.
             */

            if (reducao && match) {

                reducao.rhs.push(
                    normalizarSimbolo(match[1])
                );

                continue;
            }

            // Não terminal produzido pela redução.

            match = linha.match(
                /^-> \$\$ = nterm (.+?) \(/
            );

            if (reducao && match) {

                reducao.lhs = match[1];

                continue;
            }

            // Estado efetivamente alcançado.

            match = linha.match(
                /^Entering state (\d+)$/
            );

            if (match) {

                const estado = Number(match[1]);

                if (pendente) {

                    registrarDeslocamento(estado);

                } else if (
                    reducao &&
                    reducao.lhs !== null
                ) {

                    registrarReducao(estado);
                }

                continue;
            }

            // Verifica a pilha contra o Bison.

            match = linha.match(
                /^Stack now (.+)$/
            );

            if (match) {

                estadosEsperados =
                    match[1].trim().split(/\s+/);

                const estadosAtuais =
                    pilha.filter(
                        (_, indice) => indice % 2 === 0
                    );

                if (
                    estadosAtuais.join(" ") !==
                    estadosEsperados.join(" ")
                ) {

                    throw new Error(
                        "Pilha reconstruída diverge " +
                        "da pilha real do Bison."
                    );
                }
            }
        }

        if (pendente || reducao) {

            throw new Error(
                "Registro de ações incompleto."
            );
        }

        const status =
            resultado.analiseSintatica.status;

        if (status === "SUCESSO") {

            if (cursorEntrada !== tokens.length) {

                throw new Error(
                    "Quantidade de tokens deslocados " +
                    "incompatível com a entrada."
                );
            }

            const passo = criarAcao(
                "ACEITACAO",
                "Aceitar"
            );

            passo.descricao =
                "Programa aceito pelo analisador sintático.";

            registrar(passo);

        } else if (status === "ERRO") {

            const passo = criarAcao(
                "ERRO",
                "Erro"
            );

            passo.descricao =
                resultado.erros.find(
                    erro => erro.etapa === "SINTATICA"
                )?.mensagem ??
                "Programa rejeitado pelo analisador.";

            registrar(passo);
        }

    } catch (erro) {

        aviso = erro.message;
    }

    return {

        tokens,

        passos,

        completo: aviso === null,

        aviso
    };
}

module.exports = {

    extrairAcoesLALR
};
