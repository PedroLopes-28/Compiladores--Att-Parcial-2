
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include "ast.h"

NoAST *criarNo(
    TipoNo tipo,
    const char *valor,
    int linha
) {
    NoAST *no = malloc(sizeof(NoAST));

    if (no == NULL) {
        fprintf(stderr, "Erro de alocacao.\n");
        exit(EXIT_FAILURE);
    }

    no->tipo = tipo;
    no->linha = linha;
    no->filho = NULL;
    no->irmao = NULL;

    no->valor = valor ? strdup(valor) : NULL;

    return no;
}

void adicionarFilho(NoAST *pai, NoAST *filho)
{
    if (pai == NULL || filho == NULL)
        return;

    if (pai->filho == NULL) {
        pai->filho = filho;
        return;
    }

    NoAST *atual = pai->filho;

    while (atual->irmao != NULL)
        atual = atual->irmao;

    atual->irmao = filho;
}

NoAST *criarOperacao(
    TipoNo tipo,
    NoAST *esquerda,
    NoAST *direita,
    int linha
) {
    NoAST *no = criarNo(tipo, NULL, linha);

    adicionarFilho(no, esquerda);
    adicionarFilho(no, direita);

    return no;
}

const char *nomeTipoNo(TipoNo tipo)
{
    switch (tipo) {

        case AST_PROGRAMA: return "PROGRAMA";
        case AST_BLOCO: return "BLOCO";
        case AST_DECLARACAO: return "DECLARACAO";
        case AST_DECLARACAO_VETOR: return "DECLARACAO_VETOR";

        case AST_TIPO_INTEIRO: return "TIPO_INTEIRO";
        case AST_TIPO_REAL: return "TIPO_REAL";
        case AST_TIPO_LISTAINT: return "LISTAINT";
        case AST_TIPO_LISTAREAL: return "LISTAREAL";

        case AST_ATRIBUICAO: return "ATRIBUICAO";
        case AST_LEIA: return "LEIA";
        case AST_ESCREVA: return "ESCREVA";
        case AST_SE: return "SE";
        case AST_FACA: return "FACA";

        case AST_IDENTIFICADOR: return "IDENTIFICADOR";
        case AST_ACESSO_VETOR: return "ACESSO_VETOR";
        case AST_NUM_INTEIRO: return "NUM_INTEIRO";
        case AST_NUM_REAL: return "NUM_REAL";
        case AST_TEXTO: return "TEXTO";

        case AST_SOMA: return "SOMA";
        case AST_SUBTRACAO: return "SUBTRACAO";
        case AST_MULTIPLICACAO: return "MULTIPLICACAO";
        case AST_DIVISAO: return "DIVISAO";

        case AST_MAIOR: return "MA";
        case AST_MENOR: return "ME";
        case AST_IGUAL: return "IG";

        case AST_OU: return "OU";
        case AST_EE: return "EE";
        case AST_NAO: return "NAO";

        default: return "DESCONHECIDO";
    }
}

void imprimirAST(NoAST *no, int nivel)
{
    if (no == NULL)
        return;

    for (int i = 0; i < nivel; i++)
        printf("    ");

    printf("%s", nomeTipoNo(no->tipo));

    if (no->valor != NULL)
        printf(": %s", no->valor);

    printf(" [linha %d]\n", no->linha);

    imprimirAST(no->filho, nivel + 1);
    imprimirAST(no->irmao, nivel);
}

void liberarAST(NoAST *no)
{
    if (no == NULL)
        return;

    liberarAST(no->filho);
    liberarAST(no->irmao);

    free(no->valor);
    free(no);
}
