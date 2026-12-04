
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <stdarg.h>
#include <errno.h>
#include "resultado.h"

#include "semantico.h"

/* Declaracoes auxiliares */

static void analisarComando(
    ContextoSemantico *ctx,
    const NoAST *no
);

static void analisarBloco(
    ContextoSemantico *ctx,
    const NoAST *bloco
);

/* ==============================
   TRATAMENTO DE ERROS
   ============================== */

static void erroSemantico(
    ContextoSemantico *ctx,
    int linha,
    const char *formato,
    ...
) {
    ctx->quantidadeErros++;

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

    char *mensagem = malloc(
        (size_t)tamanho + 1
    );

    if (mensagem == NULL) {
        va_end(args);
        exit(EXIT_FAILURE);
    }

    vsnprintf(
        mensagem,
        (size_t)tamanho + 1,
        formato,
        args
    );

    va_end(args);

    registrarErro(
        ETAPA_SEMANTICA,
        linha,
        "%s",
        mensagem
    );

    free(mensagem);
}

/* ==============================
   FUNCOES DE TIPOS
   ============================== */

static int ehNumerico(TipoDado tipo)
{
    return tipo == DADO_INTEIRO ||
           tipo == DADO_REAL;
}

static int ehVetor(TipoDado tipo)
{
    return tipo == DADO_LISTAINT ||
           tipo == DADO_LISTAREAL;
}

static TipoDado tipoElemento(TipoDado tipo)
{
    switch (tipo) {

        case DADO_LISTAINT:
            return DADO_INTEIRO;

        case DADO_LISTAREAL:
            return DADO_REAL;

        default:
            return DADO_INVALIDO;
    }
}

static int tiposCompativeis(
    TipoDado destino,
    TipoDado origem
) {
    if (destino == origem)
        return 1;

    if (destino == DADO_REAL &&
        origem == DADO_INTEIRO)
        return 1;

    return 0;
}

/* ==============================
   CONSTANTES
   ============================== */

static int constanteZero(const NoAST *no)
{
    if (no == NULL || no->valor == NULL)
        return 0;

    if (no->tipo != AST_NUM_INTEIRO &&
        no->tipo != AST_NUM_REAL)
        return 0;

    const char *p = no->valor;

    while (*p != '\0') {

        if (*p != '0' && *p != ',')
            return 0;

        p++;
    }

    return 1;
}

/* ==============================
   ANALISE DE VARIAVEIS
   ============================== */

static TipoDado analisarVariavel(
    ContextoSemantico *ctx,
    const NoAST *no
) {
    Simbolo *simbolo = buscarSimbolo(
        ctx->tabela,
        no->valor
    );

    if (simbolo == NULL) {

        erroSemantico(
            ctx,
            no->linha,
            "variavel '%s' nao declarada.",
            no->valor
        );

        return DADO_INVALIDO;
    }

    /* Variavel sem indice */

    if (no->tipo == AST_IDENTIFICADOR) {

        if (ehVetor(simbolo->tipo)) {

            erroSemantico(
                ctx,
                no->linha,
                "vetor '%s' utilizado sem indice.",
                no->valor
            );

            return DADO_INVALIDO;
        }

        return simbolo->tipo;
    }

    /* Variavel com indice */

    if (no->tipo == AST_ACESSO_VETOR) {

        if (!ehVetor(simbolo->tipo)) {

            erroSemantico(
                ctx,
                no->linha,
                "'%s' nao e um vetor.",
                no->valor
            );

            return DADO_INVALIDO;
        }

        const NoAST *indice = no->filho;

        TipoDado tipoIndice =
            analisarExpressao(ctx, indice);

        if (tipoIndice == DADO_INVALIDO)
            return DADO_INVALIDO;

        if (tipoIndice != DADO_INTEIRO) {

            erroSemantico(
                ctx,
                no->linha,
                "indice do vetor '%s' "
                "deve ser INTEIRO.",
                no->valor
            );

            return DADO_INVALIDO;
        }

        /* Verificacao de indice constante */

        if (indice->tipo == AST_NUM_INTEIRO) {

            char *fim;

            errno = 0;

            long valor = strtol(
                indice->valor,
                &fim,
                10
            );

            if (errno == ERANGE ||
                *fim != '\0' ||
                valor < 0 ||
                valor >= simbolo->dimensao) {

                erroSemantico(
                    ctx,
                    no->linha,
                    "indice %s fora dos limites "
                    "do vetor '%s' [0..%d].",
                    indice->valor,
                    no->valor,
                    simbolo->dimensao - 1
                );

                return DADO_INVALIDO;
            }
        }

        return tipoElemento(simbolo->tipo);
    }

    return DADO_INVALIDO;
}

/* ==============================
   OPERACOES ARITMETICAS
   ============================== */

static TipoDado analisarAritmetica(
    ContextoSemantico *ctx,
    const NoAST *no
) {
    const NoAST *esquerda = no->filho;

    const NoAST *direita =
        esquerda ? esquerda->irmao : NULL;

    TipoDado tipoEsquerda =
        analisarExpressao(ctx, esquerda);

    TipoDado tipoDireita =
        analisarExpressao(ctx, direita);

    if (tipoEsquerda == DADO_INVALIDO ||
        tipoDireita == DADO_INVALIDO)
        return DADO_INVALIDO;

    if (!ehNumerico(tipoEsquerda) ||
        !ehNumerico(tipoDireita)) {

        erroSemantico(
            ctx,
            no->linha,
            "operacao %s exige "
            "operandos numericos.",
            nomeTipoNo(no->tipo)
        );

        return DADO_INVALIDO;
    }

    if (no->tipo == AST_DIVISAO &&
        constanteZero(direita)) {

        erroSemantico(
            ctx,
            no->linha,
            "divisao por zero."
        );

        return DADO_INVALIDO;
    }

    if (tipoEsquerda == DADO_REAL ||
        tipoDireita == DADO_REAL)
        return DADO_REAL;

    return DADO_INTEIRO;
}

/* ==============================
   OPERACOES RELACIONAIS
   ============================== */

static TipoDado analisarRelacional(
    ContextoSemantico *ctx,
    const NoAST *no
) {
    const NoAST *esquerda = no->filho;

    const NoAST *direita =
        esquerda ? esquerda->irmao : NULL;

    TipoDado tipoEsquerda =
        analisarExpressao(ctx, esquerda);

    TipoDado tipoDireita =
        analisarExpressao(ctx, direita);

    if (tipoEsquerda == DADO_INVALIDO ||
        tipoDireita == DADO_INVALIDO)
        return DADO_INVALIDO;

    if (!ehNumerico(tipoEsquerda) ||
        !ehNumerico(tipoDireita)) {

        erroSemantico(
            ctx,
            no->linha,
            "operador relacional %s exige "
            "operandos numericos.",
            nomeTipoNo(no->tipo)
        );

        return DADO_INVALIDO;
    }

    return DADO_LOGICO;
}

/* ==============================
   OPERACOES LOGICAS
   ============================== */

static TipoDado analisarLogica(
    ContextoSemantico *ctx,
    const NoAST *no
) {
    const NoAST *esquerda = no->filho;

    TipoDado tipoEsquerda =
        analisarExpressao(ctx, esquerda);

    /* Operador unario NAO */

    if (no->tipo == AST_NAO) {

        if (tipoEsquerda == DADO_INVALIDO)
            return DADO_INVALIDO;

        if (tipoEsquerda != DADO_LOGICO) {

            erroSemantico(
                ctx,
                no->linha,
                "operador NAO exige "
                "operando logico."
            );

            return DADO_INVALIDO;
        }

        return DADO_LOGICO;
    }

    /* Operadores binarios OU e EE */

    const NoAST *direita =
        esquerda ? esquerda->irmao : NULL;

    TipoDado tipoDireita =
        analisarExpressao(ctx, direita);

    if (tipoEsquerda == DADO_INVALIDO ||
        tipoDireita == DADO_INVALIDO)
        return DADO_INVALIDO;

    if (tipoEsquerda != DADO_LOGICO ||
        tipoDireita != DADO_LOGICO) {

        erroSemantico(
            ctx,
            no->linha,
            "operador %s exige "
            "operandos logicos.",
            nomeTipoNo(no->tipo)
        );

        return DADO_INVALIDO;
    }

    return DADO_LOGICO;
}

/* ==============================
   ANALISE DE EXPRESSOES
   ============================== */

TipoDado analisarExpressao(
    ContextoSemantico *ctx,
    const NoAST *no
) {
    if (no == NULL)
        return DADO_INVALIDO;

    switch (no->tipo) {

        case AST_NUM_INTEIRO:
            return DADO_INTEIRO;

        case AST_NUM_REAL:
            return DADO_REAL;

        case AST_TEXTO:
            return DADO_TEXTO;

        case AST_IDENTIFICADOR:
        case AST_ACESSO_VETOR:

            return analisarVariavel(ctx, no);

        case AST_SOMA:
        case AST_SUBTRACAO:
        case AST_MULTIPLICACAO:
        case AST_DIVISAO:

            return analisarAritmetica(ctx, no);

        case AST_MAIOR:
        case AST_MENOR:
        case AST_IGUAL:

            return analisarRelacional(ctx, no);

        case AST_OU:
        case AST_EE:
        case AST_NAO:

            return analisarLogica(ctx, no);

        default:

            erroSemantico(
                ctx,
                no->linha,
                "expressao invalida: %s.",
                nomeTipoNo(no->tipo)
            );

            return DADO_INVALIDO;
    }
}

/* ==============================
   COMANDO DE ATRIBUICAO
   ============================== */

static void analisarAtribuicao(
    ContextoSemantico *ctx,
    const NoAST *no
) {
    const NoAST *destino = no->filho;

    const NoAST *origem =
        destino ? destino->irmao : NULL;

    TipoDado tipoDestino =
        analisarExpressao(ctx, destino);

    TipoDado tipoOrigem =
        analisarExpressao(ctx, origem);

    if (tipoDestino == DADO_INVALIDO ||
        tipoOrigem == DADO_INVALIDO)
        return;

    if (!tiposCompativeis(
            tipoDestino,
            tipoOrigem
        )) {

        erroSemantico(
            ctx,
            no->linha,
            "atribuicao incompativel: "
            "nao e possivel atribuir %s "
            "a '%s' do tipo %s.",
            nomeTipoDado(tipoOrigem),
            destino->valor,
            nomeTipoDado(tipoDestino)
        );
    }
}

/* ==============================
   COMANDO LEIA
   ============================== */

static void analisarLeia(
    ContextoSemantico *ctx,
    const NoAST *no
) {
    const NoAST *bloco = no->filho;

    if (bloco == NULL)
        return;

    const NoAST *variavel = bloco->filho;

    while (variavel != NULL) {

        TipoDado tipo =
            analisarExpressao(ctx, variavel);

        if (tipo != DADO_INVALIDO &&
            !ehNumerico(tipo)) {

            erroSemantico(
                ctx,
                variavel->linha,
                "LEIA exige uma variavel numerica."
            );
        }

        variavel = variavel->irmao;
    }
}

/* ==============================
   COMANDO ESCREVA
   ============================== */

static void analisarEscreva(
    ContextoSemantico *ctx,
    const NoAST *no
) {
    const NoAST *bloco = no->filho;

    if (bloco == NULL)
        return;

    const NoAST *item = bloco->filho;

    while (item != NULL) {

        TipoDado tipo =
            analisarExpressao(ctx, item);

        if (tipo != DADO_INVALIDO &&
            tipo != DADO_TEXTO &&
            !ehNumerico(tipo)) {

            erroSemantico(
                ctx,
                item->linha,
                "argumento invalido em ESCREVA."
            );
        }

        item = item->irmao;
    }
}

/* ==============================
   COMANDO SE
   ============================== */

static void analisarSe(
    ContextoSemantico *ctx,
    const NoAST *no
) {
    const NoAST *condicao = no->filho;

    if (condicao == NULL)
        return;

    TipoDado tipoCondicao =
        analisarExpressao(ctx, condicao);

    if (tipoCondicao != DADO_INVALIDO &&
        tipoCondicao != DADO_LOGICO) {

        erroSemantico(
            ctx,
            no->linha,
            "condicao do SE deve ser logica."
        );
    }

    const NoAST *entao = condicao->irmao;

    if (entao != NULL) {

        analisarBloco(ctx, entao);

        const NoAST *senao = entao->irmao;

        if (senao != NULL)
            analisarBloco(ctx, senao);
    }
}

/* ==============================
   COMANDO FACA
   ============================== */

static void analisarFaca(
    ContextoSemantico *ctx,
    const NoAST *no
) {
    const NoAST *corpo = no->filho;

    if (corpo == NULL)
        return;

    analisarBloco(ctx, corpo);

    const NoAST *condicao = corpo->irmao;

    TipoDado tipoCondicao =
        analisarExpressao(ctx, condicao);

    if (tipoCondicao != DADO_INVALIDO &&
        tipoCondicao != DADO_LOGICO) {

        erroSemantico(
            ctx,
            no->linha,
            "condicao do ENQUANTO "
            "deve ser logica."
        );
    }
}

/* ==============================
   ANALISE DE COMANDOS
   ============================== */

static void analisarComando(
    ContextoSemantico *ctx,
    const NoAST *no
) {
    if (no == NULL)
        return;

    switch (no->tipo) {

        case AST_ATRIBUICAO:
            analisarAtribuicao(ctx, no);
            break;

        case AST_LEIA:
            analisarLeia(ctx, no);
            break;

        case AST_ESCREVA:
            analisarEscreva(ctx, no);
            break;

        case AST_SE:
            analisarSe(ctx, no);
            break;

        case AST_FACA:
            analisarFaca(ctx, no);
            break;

        case AST_BLOCO:
            analisarBloco(ctx, no);
            break;

        default:

            erroSemantico(
                ctx,
                no->linha,
                "comando invalido: %s.",
                nomeTipoNo(no->tipo)
            );

            break;
    }
}

/* ==============================
   ANALISE DE BLOCOS
   ============================== */

static void analisarBloco(
    ContextoSemantico *ctx,
    const NoAST *bloco
) {
    if (bloco == NULL)
        return;

    const NoAST *comando = bloco->filho;

    while (comando != NULL) {

        analisarComando(ctx, comando);

        comando = comando->irmao;
    }
}

/* ==============================
   ANALISADOR SEMANTICO PRINCIPAL
   ============================== */

int analisarSemantica(
    const NoAST *raiz,
    const TabelaSimbolos *tabela
) {
    ContextoSemantico ctx;

    ctx.tabela = tabela;
    ctx.quantidadeErros = 0;

    if (raiz == NULL ||
        raiz->tipo != AST_PROGRAMA)
        return 0;

    const NoAST *declaracoes = raiz->filho;

    const NoAST *comandos =
        declaracoes ? declaracoes->irmao : NULL;

    if (comandos == NULL)
        return 0;

    if (!resultadoGlobal.modoJSON) {

        printf("\n");
        printf("============================\n");
        printf("ANALISE SEMANTICA\n");
        printf("============================\n");
    }

    analisarBloco(&ctx, comandos);

    if (!resultadoGlobal.modoJSON) {

        if (ctx.quantidadeErros == 0) {

            printf(
                "Nenhum erro semantico encontrado.\n"
            );

        } else {

            printf(
                "Total de erros semanticos: %d\n",
                ctx.quantidadeErros
            );
        }
    }

    return ctx.quantidadeErros == 0;
}
