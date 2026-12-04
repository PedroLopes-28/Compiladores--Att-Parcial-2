
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <limits.h>
#include <errno.h>
#include "resultado.h"

#include "tabela_simbolos.h"

void inicializarTabela(TabelaSimbolos *tabela)
{
    tabela->inicio = NULL;
    tabela->fim = NULL;
    tabela->quantidade = 0;
}

const char *nomeTipoDado(TipoDado tipo)
{
    switch (tipo) {

        case DADO_INTEIRO:
            return "INTEIRO";

        case DADO_REAL:
            return "REAL";

        case DADO_LISTAINT:
            return "LISTAINT";

        case DADO_LISTAREAL:
            return "LISTAREAL";

        case DADO_LOGICO:
            return "LOGICO";

        case DADO_TEXTO:
            return "TEXTO";

        default:
            return "INVALIDO";
    }
}

Simbolo *buscarSimbolo(
    const TabelaSimbolos *tabela,
    const char *nome
) {
    Simbolo *atual = tabela->inicio;

    while (atual != NULL) {

        if (strcmp(atual->nome, nome) == 0)
            return atual;

        atual = atual->proximo;
    }

    return NULL;
}

int inserirSimbolo(
    TabelaSimbolos *tabela,
    const char *nome,
    TipoDado tipo,
    int dimensao,
    int linha
) {
    Simbolo *existente = buscarSimbolo(
        tabela, nome
    );

    if (existente != NULL) {

    registrarErro(
        ETAPA_SEMANTICA,
        linha,
        "Variavel '%s' ja declarada na linha %d.",
        nome,
        existente->linha
    );

    return 0;
}

    Simbolo *novo = malloc(sizeof(Simbolo));

    if (novo == NULL) {
        fprintf(stderr, "Erro de alocacao.\n");
        exit(EXIT_FAILURE);
    }

    novo->nome = strdup(nome);

    if (novo->nome == NULL) {
        free(novo);
        fprintf(stderr, "Erro de alocacao.\n");
        exit(EXIT_FAILURE);
    }

    novo->tipo = tipo;
    novo->dimensao = dimensao;
    novo->linha = linha;
    novo->proximo = NULL;

    if (tabela->inicio == NULL) {

        tabela->inicio = novo;
        tabela->fim = novo;

    } else {

        tabela->fim->proximo = novo;
        tabela->fim = novo;
    }

    tabela->quantidade++;

    return 1;
}

static TipoDado converterTipo(TipoNo tipo)
{
    switch (tipo) {

        case AST_TIPO_INTEIRO:
            return DADO_INTEIRO;

        case AST_TIPO_REAL:
            return DADO_REAL;

        case AST_TIPO_LISTAINT:
            return DADO_LISTAINT;

        case AST_TIPO_LISTAREAL:
            return DADO_LISTAREAL;

        default:
            return DADO_INVALIDO;
    }
}

static int processarDeclaracao(
    TabelaSimbolos *tabela,
    const NoAST *declaracao
) {
    const NoAST *noTipo = declaracao->filho;

    if (noTipo == NULL)
        return 0;

    TipoDado tipo = converterTipo(noTipo->tipo);

    if (tipo == DADO_INVALIDO)
        return 0;

    const NoAST *bloco = noTipo->irmao;

    if (bloco == NULL)
        return 0;

    const NoAST *item = bloco->filho;

    int sucesso = 1;

    while (item != NULL) {

        int dimensao = 0;

        if (item->tipo == AST_DECLARACAO_VETOR) {

            const NoAST *tamanho = item->filho;

            if (tamanho == NULL ||
                tamanho->valor == NULL) {

                sucesso = 0;
                item = item->irmao;
                continue;
            }

            char *fim;

            errno = 0;

            long valor = strtol(
                tamanho->valor, &fim, 10
            );

            if (errno == ERANGE ||
                    *fim != '\0' ||
                    valor <= 0 ||
                    valor > INT_MAX) {

                    registrarErro(
                        ETAPA_SEMANTICA,
                        item->linha,
                        "Dimensao invalida para '%s'.",
                        item->valor
                    );

                    sucesso = 0;

                    item = item->irmao;
                    continue;
                }

            dimensao = (int) valor;
        }

        if (!inserirSimbolo(
                tabela,
                item->valor,
                tipo,
                dimensao,
                item->linha
            )) {

            sucesso = 0;
        }

        item = item->irmao;
    }

    return sucesso;
}

int construirTabela(
    TabelaSimbolos *tabela,
    const NoAST *raiz
) {
    if (raiz == NULL ||
        raiz->tipo != AST_PROGRAMA) {

        return 0;
    }

    const NoAST *blocoDeclaracoes = raiz->filho;

    if (blocoDeclaracoes == NULL ||
        blocoDeclaracoes->tipo != AST_BLOCO) {

        return 0;
    }

    const NoAST *declaracao =
        blocoDeclaracoes->filho;

    int sucesso = 1;

    while (declaracao != NULL) {

        if (declaracao->tipo == AST_DECLARACAO) {

            if (!processarDeclaracao(
                    tabela, declaracao
                )) {

                sucesso = 0;
            }
        }

        declaracao = declaracao->irmao;
    }

    return sucesso;
}

void imprimirTabela(
    const TabelaSimbolos *tabela
) {
    printf("\n");
    printf("========================================"
           "====================\n");

    printf("TABELA DE SIMBOLOS\n");

    printf("========================================"
           "====================\n");

    printf("%-16s %-14s %-12s %-8s\n",
           "Identificador",
           "Tipo",
           "Dimensao",
           "Linha");

    printf("----------------------------------------"
           "--------------------\n");

    const Simbolo *atual = tabela->inicio;

    while (atual != NULL) {

        printf("%-16s %-14s",
               atual->nome,
               nomeTipoDado(atual->tipo));

        if (atual->dimensao == 0)
            printf(" %-12s", "-");
        else
            printf(" %-12d", atual->dimensao);

        printf(" %-8d\n", atual->linha);

        atual = atual->proximo;
    }

    printf("----------------------------------------"
           "--------------------\n");

    printf("Total de simbolos: %d\n",
           tabela->quantidade);
}

void liberarTabela(TabelaSimbolos *tabela)
{
    Simbolo *atual = tabela->inicio;

    while (atual != NULL) {

        Simbolo *proximo = atual->proximo;

        free(atual->nome);
        free(atual);

        atual = proximo;
    }

    inicializarTabela(tabela);
}
