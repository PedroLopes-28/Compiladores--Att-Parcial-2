#ifndef JSON_H
#define JSON_H

#include "ast.h"
#include "resultado.h"
#include "tabela_simbolos.h"

void exportarJSON(
    const ResultadoCompilacao *resultado,
    const NoAST *raiz,
    const TabelaSimbolos *tabela,
    int sucesso
);

#endif