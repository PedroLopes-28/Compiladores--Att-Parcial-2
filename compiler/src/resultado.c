
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdarg.h>

#include "resultado.h"

ResultadoCompilacao resultadoGlobal;

static void *alocar(size_t tamanho)
{
    void *ptr = malloc(tamanho);

    if (ptr == NULL) {
        fprintf(stderr, "Erro de alocacao.\n");
        exit(EXIT_FAILURE);
    }

    return ptr;
}

static char *copiarTexto(const char *texto)
{
    char *copia = strdup(texto);

    if (copia == NULL) {
        fprintf(stderr, "Erro de alocacao.\n");
        exit(EXIT_FAILURE);
    }

    return copia;
}

void inicializarResultado(int modoJSON)
{
    memset(
        &resultadoGlobal,
        0,
        sizeof(ResultadoCompilacao)
    );

    resultadoGlobal.modoJSON = modoJSON;
}

const char *nomeEtapa(EtapaAnalise etapa)
{
    switch (etapa) {

        case ETAPA_LEXICA:
            return "LEXICA";

        case ETAPA_SINTATICA:
            return "SINTATICA";

        case ETAPA_SEMANTICA:
            return "SEMANTICA";

        default:
            return "DESCONHECIDA";
    }
}


void registrarToken(
    const char *tipo,
    const char *lexema,
    int linha,
    int coluna,
    size_t posicao,
    size_t comprimento
) {

    TokenRegistrado *token =
        malloc(sizeof(TokenRegistrado));

    if (token == NULL) {

        fprintf(stderr, "Erro de alocacao de token.\n");

        exit(EXIT_FAILURE);
    }

    token->tipo = strdup(tipo);
    token->lexema = strdup(lexema);

    if (token->tipo == NULL ||
        token->lexema == NULL) {

        free(token->tipo);
        free(token->lexema);
        free(token);

        fprintf(stderr, "Erro de alocacao de texto.\n");

        exit(EXIT_FAILURE);
    }

    token->linha = linha;
    token->coluna = coluna;

    token->posicao = posicao;
    token->comprimento = comprimento;

    token->proximo = NULL;

    if (resultadoGlobal.primeiroToken == NULL) {

        resultadoGlobal.primeiroToken = token;

    } else {

        resultadoGlobal.ultimoToken->proximo = token;
    }

    resultadoGlobal.ultimoToken = token;

    resultadoGlobal.quantidadeTokens++;

    if (!resultadoGlobal.modoJSON) {

        printf(
            "Linha %d | Coluna %d | %-20s | %s\n",
            linha,
            coluna,
            tipo,
            lexema
        );
    }
}


void registrarErro(
    EtapaAnalise etapa,
    int linha,
    const char *formato,
    ...
) {
    va_list args;
    va_list copia;

    va_start(args, formato);
    va_copy(copia, args);

    int tamanho = vsnprintf(
        NULL, 0, formato, copia
    );

    va_end(copia);

    if (tamanho < 0) {
        va_end(args);
        return;
    }

    char *mensagem = alocar(
        (size_t)tamanho + 1
    );

    vsnprintf(
        mensagem,
        (size_t)tamanho + 1,
        formato,
        args
    );

    va_end(args);

    ErroRegistrado *novo =
        alocar(sizeof(ErroRegistrado));

    novo->etapa = etapa;
    novo->linha = linha;
    novo->mensagem = mensagem;
    novo->proximo = NULL;

    if (resultadoGlobal.primeiroErro == NULL) {

        resultadoGlobal.primeiroErro = novo;

    } else {

        resultadoGlobal.ultimoErro->proximo = novo;
    }

    resultadoGlobal.ultimoErro = novo;
    resultadoGlobal.quantidadeErros++;

    switch (etapa) {

        case ETAPA_LEXICA:
            resultadoGlobal.errosLexicos++;
            break;

        case ETAPA_SINTATICA:
            resultadoGlobal.errosSintaticos++;
            break;

        case ETAPA_SEMANTICA:
            resultadoGlobal.errosSemanticos++;
            break;
    }

    if (!resultadoGlobal.modoJSON) {

        fprintf(
            stderr,
            "Erro %s na linha %d: %s\n",
            nomeEtapa(etapa),
            linha,
            mensagem
        );
    }
}

void liberarResultado(void)
{
    TokenRegistrado *token =
        resultadoGlobal.primeiroToken;

    while (token != NULL) {

        TokenRegistrado *proximo =
            token->proximo;

        free(token->tipo);
        free(token->lexema);
        free(token);

        token = proximo;
    }

    ErroRegistrado *erro =
        resultadoGlobal.primeiroErro;

    while (erro != NULL) {

        ErroRegistrado *proximo =
            erro->proximo;

        free(erro->mensagem);
        free(erro);

        erro = proximo;
    }

    memset(
        &resultadoGlobal,
        0,
        sizeof(ResultadoCompilacao)
    );
}
