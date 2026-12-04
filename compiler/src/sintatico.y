
%code requires {
    #include "ast.h"
}

%{
#include <stdio.h>
#include <stdlib.h>
#include "ast.h"
#include "resultado.h"

int yylex(void);
void yyerror(const char *mensagem);

extern int yylineno;

NoAST *raizAST = NULL;

/* Cria um no a partir de um lexema do Flex. */
static NoAST *criarFolha(
    TipoNo tipo,
    char *texto,
    int linha
) {
    NoAST *no = criarNo(tipo, texto, linha);
    free(texto);
    return no;
}
%}

%define lr.type lalr
%define parse.error detailed
%define parse.lac full
%define parse.trace
%define lr.default-reduction accepting

%locations

%union {
    char *texto;
    NoAST *no;
    TipoNo tipo;
}

%token PROGRAMA FIMPROG

%token TIPO_INTEIRO TIPO_REAL
%token LISTAINT LISTAREAL

%token LEIA ESCREVA

%token SE ENTAO SENAO FIMSE
%token FACA ENQUANTO

%token MA ME IG
%token OU EE NAO

%token SOMA SUBTRACAO
%token MULTIPLICACAO DIVISAO

%token ATRIBUICAO
%token PONTO VIRGULA

%token ABRE_PARENTESES FECHA_PARENTESES
%token ABRE_COLCHETES FECHA_COLCHETES

%token <texto> IDENTIFICADOR
%token <texto> NUM_INTEIRO NUM_REAL
%token <texto> TEXTO

%token INVALIDO

%type <no> programa
%type <no> declaracoes declaracao
%type <no> lista_identificadores
%type <no> lista_vetores declaracao_vetor

%type <no> comandos comando
%type <no> atribuicao entrada saida
%type <no> selecao repeticao

%type <no> lista_variaveis
%type <no> lista_saida item_saida

%type <no> variavel
%type <no> expressao termo fator

%type <no> expressao_logica
%type <no> conjuncao negacao relacao

%type <tipo> tipo_escalar tipo_lista
%type <tipo> operador_relacional

%destructor { free($$); } <texto>
%destructor { liberarAST($$); } <no>

%start programa

%%

programa
    : PROGRAMA declaracoes comandos FIMPROG
    {
        raizAST = criarNo(
            AST_PROGRAMA, NULL, @1.first_line
        );

        adicionarFilho(raizAST, $2);
        adicionarFilho(raizAST, $3);

        $$ = NULL;
    }
    ;

declaracoes
    : %empty
    {
        $$ = criarNo(
            AST_BLOCO, "DECLARACOES",
            @$.first_line
        );
    }
    | declaracoes declaracao
    {
        adicionarFilho($1, $2);
        $$ = $1;
    }
    ;

declaracao
    : tipo_escalar lista_identificadores PONTO
    {
        $$ = criarNo(
            AST_DECLARACAO, NULL, @1.first_line
        );

        adicionarFilho(
            $$, criarNo($1, NULL, @1.first_line)
        );

        adicionarFilho($$, $2);
    }
    | tipo_lista lista_vetores PONTO
    {
        $$ = criarNo(
            AST_DECLARACAO, NULL, @1.first_line
        );

        adicionarFilho(
            $$, criarNo($1, NULL, @1.first_line)
        );

        adicionarFilho($$, $2);
    }
    ;

tipo_escalar
    : TIPO_INTEIRO
    {
        $$ = AST_TIPO_INTEIRO;
    }
    | TIPO_REAL
    {
        $$ = AST_TIPO_REAL;
    }
    ;

tipo_lista
    : LISTAINT
    {
        $$ = AST_TIPO_LISTAINT;
    }
    | LISTAREAL
    {
        $$ = AST_TIPO_LISTAREAL;
    }
    ;

lista_identificadores
    : IDENTIFICADOR
    {
        $$ = criarNo(
            AST_BLOCO, "IDENTIFICADORES",
            @1.first_line
        );

        adicionarFilho(
            $$,
            criarFolha(
                AST_IDENTIFICADOR, $1,
                @1.first_line
            )
        );
    }
    | lista_identificadores VIRGULA IDENTIFICADOR
    {
        adicionarFilho(
            $1,
            criarFolha(
                AST_IDENTIFICADOR, $3,
                @3.first_line
            )
        );

        $$ = $1;
    }
    ;

lista_vetores
    : declaracao_vetor
    {
        $$ = criarNo(
            AST_BLOCO, "VETORES", @1.first_line
        );

        adicionarFilho($$, $1);
    }
    | lista_vetores VIRGULA declaracao_vetor
    {
        adicionarFilho($1, $3);
        $$ = $1;
    }
    ;

declaracao_vetor
    : IDENTIFICADOR ABRE_COLCHETES
      NUM_INTEIRO FECHA_COLCHETES
    {
        $$ = criarFolha(
            AST_DECLARACAO_VETOR,
            $1, @1.first_line
        );

        adicionarFilho(
            $$,
            criarFolha(
                AST_NUM_INTEIRO,
                $3, @3.first_line
            )
        );
    }
    ;

comandos
    : comando
    {
        $$ = criarNo(
            AST_BLOCO, "COMANDOS", @1.first_line
        );

        adicionarFilho($$, $1);
    }
    | comandos comando
    {
        adicionarFilho($1, $2);
        $$ = $1;
    }
    ;

comando
    : atribuicao { $$ = $1; }
    | entrada    { $$ = $1; }
    | saida      { $$ = $1; }
    | selecao    { $$ = $1; }
    | repeticao  { $$ = $1; }
    ;

atribuicao
    : variavel ATRIBUICAO expressao PONTO
    {
        $$ = criarOperacao(
            AST_ATRIBUICAO,
            $1, $3, @2.first_line
        );
    }
    ;

entrada
    : LEIA lista_variaveis PONTO
    {
        $$ = criarNo(
            AST_LEIA, NULL, @1.first_line
        );

        adicionarFilho($$, $2);
    }
    ;

lista_variaveis
    : variavel
    {
        $$ = criarNo(
            AST_BLOCO, "VARIAVEIS",
            @1.first_line
        );

        adicionarFilho($$, $1);
    }
    | lista_variaveis VIRGULA variavel
    {
        adicionarFilho($1, $3);
        $$ = $1;
    }
    ;

saida
    : ESCREVA lista_saida PONTO
    {
        $$ = criarNo(
            AST_ESCREVA, NULL, @1.first_line
        );

        adicionarFilho($$, $2);
    }
    ;

lista_saida
    : item_saida
    {
        $$ = criarNo(
            AST_BLOCO, "ITENS_SAIDA",
            @1.first_line
        );

        adicionarFilho($$, $1);
    }
    | lista_saida VIRGULA item_saida
    {
        adicionarFilho($1, $3);
        $$ = $1;
    }
    ;

item_saida
    : TEXTO
    {
        $$ = criarFolha(
            AST_TEXTO, $1, @1.first_line
        );
    }
    | variavel
    {
        $$ = $1;
    }
    ;

selecao
    : SE expressao_logica ENTAO comando FIMSE
    {
        $$ = criarNo(
            AST_SE, NULL, @1.first_line
        );

        adicionarFilho($$, $2);

        NoAST *entao = criarNo(
            AST_BLOCO, "ENTAO", @3.first_line
        );

        adicionarFilho(entao, $4);
        adicionarFilho($$, entao);
    }
    | SE expressao_logica ENTAO comando
      SENAO comando FIMSE
    {
        $$ = criarNo(
            AST_SE, NULL, @1.first_line
        );

        adicionarFilho($$, $2);

        NoAST *entao = criarNo(
            AST_BLOCO, "ENTAO", @3.first_line
        );

        NoAST *senao = criarNo(
            AST_BLOCO, "SENAO", @5.first_line
        );

        adicionarFilho(entao, $4);
        adicionarFilho(senao, $6);

        adicionarFilho($$, entao);
        adicionarFilho($$, senao);
    }
    ;

repeticao
    : FACA comando ENQUANTO expressao_logica
    {
        $$ = criarNo(
            AST_FACA, NULL, @1.first_line
        );

        NoAST *corpo = criarNo(
            AST_BLOCO, "CORPO", @2.first_line
        );

        adicionarFilho(corpo, $2);

        adicionarFilho($$, corpo);
        adicionarFilho($$, $4);
    }
    ;

variavel
    : IDENTIFICADOR
    {
        $$ = criarFolha(
            AST_IDENTIFICADOR,
            $1, @1.first_line
        );
    }
    | IDENTIFICADOR ABRE_COLCHETES
      expressao FECHA_COLCHETES
    {
        $$ = criarFolha(
            AST_ACESSO_VETOR,
            $1, @1.first_line
        );

        adicionarFilho($$, $3);
    }
    ;

expressao
    : expressao SOMA termo
    {
        $$ = criarOperacao(
            AST_SOMA, $1, $3, @2.first_line
        );
    }
    | expressao SUBTRACAO termo
    {
        $$ = criarOperacao(
            AST_SUBTRACAO, $1, $3, @2.first_line
        );
    }
    | termo
    {
        $$ = $1;
    }
    ;

termo
    : termo MULTIPLICACAO fator
    {
        $$ = criarOperacao(
            AST_MULTIPLICACAO,
            $1, $3, @2.first_line
        );
    }
    | termo DIVISAO fator
    {
        $$ = criarOperacao(
            AST_DIVISAO,
            $1, $3, @2.first_line
        );
    }
    | fator
    {
        $$ = $1;
    }
    ;

fator
    : NUM_INTEIRO
    {
        $$ = criarFolha(
            AST_NUM_INTEIRO,
            $1, @1.first_line
        );
    }
    | NUM_REAL
    {
        $$ = criarFolha(
            AST_NUM_REAL,
            $1, @1.first_line
        );
    }
    | variavel
    {
        $$ = $1;
    }
    | ABRE_PARENTESES expressao FECHA_PARENTESES
    {
        $$ = $2;
    }
    ;

expressao_logica
    : expressao_logica OU conjuncao
    {
        $$ = criarOperacao(
            AST_OU, $1, $3, @2.first_line
        );
    }
    | conjuncao
    {
        $$ = $1;
    }
    ;

conjuncao
    : conjuncao EE negacao
    {
        $$ = criarOperacao(
            AST_EE, $1, $3, @2.first_line
        );
    }
    | negacao
    {
        $$ = $1;
    }
    ;

negacao
    : NAO negacao
    {
        $$ = criarNo(
            AST_NAO, NULL, @1.first_line
        );

        adicionarFilho($$, $2);
    }
    | relacao
    {
        $$ = $1;
    }
    | ABRE_PARENTESES expressao_logica
      FECHA_PARENTESES
    {
        $$ = $2;
    }
    ;

relacao
    : expressao operador_relacional expressao
    {
        $$ = criarOperacao(
            $2, $1, $3, @2.first_line
        );
    }
    ;

operador_relacional
    : MA { $$ = AST_MAIOR; }
    | ME { $$ = AST_MENOR; }
    | IG { $$ = AST_IGUAL; }
    ;

%%

void yyerror(const char *mensagem)
{
    registrarErro(
        ETAPA_SINTATICA,
        yylloc.first_line,
        "%s",
        mensagem
    );
}
