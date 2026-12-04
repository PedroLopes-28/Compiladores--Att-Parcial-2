
#include <stdio.h>

#include "json.h"

/* Serializa uma string com escape JSON. */

static void escreverString(const char *texto)
{
    if (texto == NULL) {
        printf("null");
        return;
    }

    putchar('"');

    const unsigned char *p =
        (const unsigned char *) texto;

    while (*p != '\0') {

        switch (*p) {

            case '"':
                printf("\\\"");
                break;

            case '\\':
                printf("\\\\");
                break;

            case '\n':
                printf("\\n");
                break;

            case '\r':
                printf("\\r");
                break;

            case '\t':
                printf("\\t");
                break;

            case '\b':
                printf("\\b");
                break;

            case '\f':
                printf("\\f");
                break;

            default:

                if (*p < 32)
                    printf("\\u%04x", (unsigned int)*p);
                else
                    putchar(*p);

                break;
        }

        p++;
    }

    putchar('"');
}

/* Serializa os tokens. */


static void exportarTokens(
    const ResultadoCompilacao *resultado
) {

    printf("[");

    const TokenRegistrado *token =
        resultado->primeiroToken;

    while (token != NULL) {

        printf("{");

        printf("\"tipo\":");
        escreverString(token->tipo);

        printf(",\"lexema\":");
        escreverString(token->lexema);

        printf(",\"linha\":%d", token->linha);

        printf(",\"coluna\":%d", token->coluna);

        printf(",\"posicao\":%zu", token->posicao);

        printf(
            ",\"comprimento\":%zu",
            token->comprimento
        );

        printf("}");

        if (token->proximo != NULL) {

            printf(",");
        }

        token = token->proximo;
    }

    printf("]");
}


/* Serializa os erros. */

static void exportarErros(
    const ResultadoCompilacao *resultado
) {
    printf("[");

    const ErroRegistrado *erro =
        resultado->primeiroErro;

    while (erro != NULL) {

        printf("{");

        printf("\"etapa\":");
        escreverString(nomeEtapa(erro->etapa));

        printf(",\"linha\":%d", erro->linha);

        printf(",\"mensagem\":");
        escreverString(erro->mensagem);

        printf("}");

        if (erro->proximo != NULL)
            printf(",");

        erro = erro->proximo;
    }

    printf("]");
}

/* Serializa a tabela de simbolos. */

static void exportarSimbolos(
    const TabelaSimbolos *tabela
) {
    printf("[");

    const Simbolo *simbolo = tabela->inicio;

    while (simbolo != NULL) {

        printf("{");

        printf("\"nome\":");
        escreverString(simbolo->nome);

        printf(",\"tipo\":");
        escreverString(
            nomeTipoDado(simbolo->tipo)
        );

        printf(
            ",\"dimensao\":%d",
            simbolo->dimensao
        );

        printf(
            ",\"linha\":%d",
            simbolo->linha
        );

        printf("}");

        if (simbolo->proximo != NULL)
            printf(",");

        simbolo = simbolo->proximo;
    }

    printf("]");
}

/* Serializa recursivamente a AST. */

static void exportarAST(const NoAST *no)
{
    if (no == NULL) {
        printf("null");
        return;
    }

    printf("{");

    printf("\"tipo\":");
    escreverString(nomeTipoNo(no->tipo));

    printf(",\"valor\":");
    escreverString(no->valor);

    printf(",\"linha\":%d", no->linha);

    printf(",\"filhos\":[");

    const NoAST *filho = no->filho;

    while (filho != NULL) {

        exportarAST(filho);

        if (filho->irmao != NULL)
            printf(",");

        filho = filho->irmao;
    }

    printf("]}");
}

static const char *statusEtapa(
    int executada,
    int erros
) {
    if (!executada)
        return "NAO_EXECUTADA";

    return erros == 0
        ? "SUCESSO"
        : "ERRO";
}

/* Exportacao principal. */

void exportarJSON(
    const ResultadoCompilacao *resultado,
    const NoAST *raiz,
    const TabelaSimbolos *tabela,
    int sucesso
) {
    printf("{");

    printf(
        "\"sucesso\":%s",
        sucesso ? "true" : "false"
    );

    printf(",\"analiseLexica\":{");

    printf("\"status\":");

    escreverString(
        resultado->errosLexicos > 0
            ? "ERRO"
            : resultado->lexicoConcluido
                ? "SUCESSO"
                : "INCOMPLETA"
    );

    printf(
        ",\"quantidadeTokens\":%d",
        resultado->quantidadeTokens
    );

    printf(
        ",\"quantidadeErros\":%d",
        resultado->errosLexicos
    );

    printf(",\"tokens\":");
    exportarTokens(resultado);

    printf("}");

    printf(",\"analiseSintatica\":{");

    printf("\"status\":");
    escreverString(
        statusEtapa(
            resultado->sintaticoExecutado,
            resultado->errosSintaticos
        )
    );

    printf(
        ",\"quantidadeErros\":%d",
        resultado->errosSintaticos
    );

    printf("}");

    printf(",\"analiseSemantica\":{");

    printf("\"status\":");
    escreverString(
        statusEtapa(
            resultado->semanticoExecutado,
            resultado->errosSemanticos
        )
    );

    printf(
        ",\"quantidadeErros\":%d",
        resultado->errosSemanticos
    );

    printf("}");

    printf(
        ",\"quantidadeErros\":%d",
        resultado->quantidadeErros
    );

    printf(",\"erros\":");
    exportarErros(resultado);

    printf(",\"tabelaSimbolos\":");
    exportarSimbolos(tabela);

    printf(",\"ast\":");
    exportarAST(raiz);

    printf("}\n");
}
