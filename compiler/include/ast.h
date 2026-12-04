
#ifndef AST_H
#define AST_H

typedef enum {
    AST_PROGRAMA,
    AST_BLOCO,
    AST_DECLARACAO,
    AST_DECLARACAO_VETOR,

    AST_TIPO_INTEIRO,
    AST_TIPO_REAL,
    AST_TIPO_LISTAINT,
    AST_TIPO_LISTAREAL,

    AST_ATRIBUICAO,
    AST_LEIA,
    AST_ESCREVA,
    AST_SE,
    AST_FACA,

    AST_IDENTIFICADOR,
    AST_ACESSO_VETOR,
    AST_NUM_INTEIRO,
    AST_NUM_REAL,
    AST_TEXTO,

    AST_SOMA,
    AST_SUBTRACAO,
    AST_MULTIPLICACAO,
    AST_DIVISAO,

    AST_MAIOR,
    AST_MENOR,
    AST_IGUAL,

    AST_OU,
    AST_EE,
    AST_NAO

} TipoNo;

typedef struct NoAST {

    TipoNo tipo;

    char *valor;

    int linha;

    struct NoAST *filho;
    struct NoAST *irmao;

} NoAST;

NoAST *criarNo(
    TipoNo tipo,
    const char *valor,
    int linha
);

void adicionarFilho(
    NoAST *pai,
    NoAST *filho
);

NoAST *criarOperacao(
    TipoNo tipo,
    NoAST *esquerda,
    NoAST *direita,
    int linha
);

void imprimirAST(NoAST *no, int nivel);

void liberarAST(NoAST *no);

const char *nomeTipoNo(TipoNo tipo);

#endif
