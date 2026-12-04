
#ifndef TABELA_SIMBOLOS_H
#define TABELA_SIMBOLOS_H

#include "ast.h"

typedef enum {

    DADO_INTEIRO,
    DADO_REAL,
    DADO_LISTAINT,
    DADO_LISTAREAL,

    DADO_LOGICO,
    DADO_TEXTO,
    DADO_INVALIDO

} TipoDado;

typedef struct Simbolo {

    char *nome;

    TipoDado tipo;

    int dimensao;
    int linha;

    struct Simbolo *proximo;

} Simbolo;

typedef struct {

    Simbolo *inicio;
    Simbolo *fim;

    int quantidade;

} TabelaSimbolos;

void inicializarTabela(TabelaSimbolos *tabela);

Simbolo *buscarSimbolo(
    const TabelaSimbolos *tabela,
    const char *nome
);

int inserirSimbolo(
    TabelaSimbolos *tabela,
    const char *nome,
    TipoDado tipo,
    int dimensao,
    int linha
);

int construirTabela(
    TabelaSimbolos *tabela,
    const NoAST *raiz
);

void imprimirTabela(
    const TabelaSimbolos *tabela
);

void liberarTabela(
    TabelaSimbolos *tabela
);

const char *nomeTipoDado(TipoDado tipo);

#endif
