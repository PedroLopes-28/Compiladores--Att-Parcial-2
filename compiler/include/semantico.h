
#ifndef SEMANTICO_H
#define SEMANTICO_H

#include "ast.h"
#include "tabela_simbolos.h"

typedef struct {

    const TabelaSimbolos *tabela;

    int quantidadeErros;

} ContextoSemantico;

int analisarSemantica(
    const NoAST *raiz,
    const TabelaSimbolos *tabela
);

TipoDado analisarExpressao(
    ContextoSemantico *contexto,
    const NoAST *no
);

#endif
