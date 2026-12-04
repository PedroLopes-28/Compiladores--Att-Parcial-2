
import type { Token } from "../types/compiler";

export interface SegmentoCodigo {

    texto: string;

    classe: string;
}

/* Associacao visual dos tokens produzidos pelo Flex */

const classesTokens: Record<string, string> = {

    PROGRAMA: "syntax-keyword",
    FIMPROG: "syntax-keyword",

    SE: "syntax-keyword",
    ENTAO: "syntax-keyword",
    SENAO: "syntax-keyword",
    FIMSE: "syntax-keyword",

    FACA: "syntax-keyword",
    ENQUANTO: "syntax-keyword",

    TIPO_INTEIRO: "syntax-type",
    TIPO_REAL: "syntax-type",
    LISTAINT: "syntax-type",
    LISTAREAL: "syntax-type",

    LEIA: "syntax-io",
    ESCREVA: "syntax-io",

    IDENTIFICADOR: "syntax-identifier",

    NUM_INTEIRO: "syntax-number",
    NUM_REAL: "syntax-number",

    TEXTO: "syntax-string",

    ATRIBUICAO: "syntax-operator",

    SOMA: "syntax-operator",
    SUBTRACAO: "syntax-operator",
    MULTIPLICACAO: "syntax-operator",
    DIVISAO: "syntax-operator",

    MA: "syntax-operator",
    ME: "syntax-operator",
    IG: "syntax-operator",

    OU: "syntax-operator",
    EE: "syntax-operator",
    NAO: "syntax-operator",

    PONTO: "syntax-delimiter",
    VIRGULA: "syntax-delimiter",

    ABRE_PARENTESES: "syntax-delimiter",
    FECHA_PARENTESES: "syntax-delimiter",

    ABRE_COLCHETES: "syntax-delimiter",
    FECHA_COLCHETES: "syntax-delimiter",

    INVALIDO: "syntax-invalid"
};

export function obterClasseToken(
    tipo: string
): string {

    return classesTokens[tipo] ?? "syntax-default";
}

export function gerarSegmentos(
    codigo: string,
    tokens: Token[]
): SegmentoCodigo[] {

    const segmentos: SegmentoCodigo[] = [];

    /*
     * O Flex trabalha com bytes UTF-8.
     * O JavaScript trabalha com strings UTF-16.
     *
     * Por isso, utilizamos os bytes originais
     * para interpretar as posicoes do Flex.
     */

    const bytes = new TextEncoder().encode(codigo);

    const decoder = new TextDecoder("utf-8");

    let cursor = 0;

    for (const token of tokens) {

        const inicio = token.posicao;

        const fim =
            inicio + token.comprimento;

        if (
            inicio < cursor ||
            fim > bytes.length ||
            fim <= inicio
        ) {

            continue;
        }

        /* Texto ignorado pelo analisador lexico */

        if (inicio > cursor) {

            segmentos.push({

                texto: decoder.decode(
                    bytes.slice(cursor, inicio)
                ),

                classe: "syntax-default"
            });
        }

        /* Token reconhecido pelo Flex */

        segmentos.push({

            texto: decoder.decode(
                bytes.slice(inicio, fim)
            ),

            classe: obterClasseToken(token.tipo)
        });

        cursor = fim;
    }

    /* Texto restante */

    if (cursor < bytes.length) {

        segmentos.push({

            texto: decoder.decode(
                bytes.slice(cursor)
            ),

            classe: "syntax-default"
        });
    }

    return segmentos;
}
