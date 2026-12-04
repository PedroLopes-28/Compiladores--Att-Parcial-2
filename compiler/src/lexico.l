
%option noyywrap
%option yylineno
%option noinput nounput

%{

#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "sintatico.tab.h"
#include "resultado.h"

/* Posicao atual no codigo-fonte */

static size_t posicaoAtual = 0;

static int linhaAtual = 1;
static int colunaAtual = 1;

/* Posicao inicial do lexema reconhecido */

static size_t posicaoToken = 0;

static int linhaToken = 1;
static int colunaToken = 1;

/* Atualiza as coordenadas apos cada reconhecimento */

static void atualizarPosicao(
    const char *texto,
    size_t tamanho
) {

    posicaoToken = posicaoAtual;

    linhaToken = linhaAtual;
    colunaToken = colunaAtual;

    for (size_t i = 0; i < tamanho; i++) {

        posicaoAtual++;

        if (texto[i] == '\n') {

            linhaAtual++;

            colunaAtual = 1;

        } else {

            colunaAtual++;
        }
    }
}

/* Executada antes da acao de cada regra */

#define YY_USER_ACTION                          \
    atualizarPosicao(yytext, (size_t)yyleng);     \
    yylloc.first_line = linhaToken;              \
    yylloc.first_column = colunaToken;           \
    yylloc.last_line = linhaAtual;               \
    yylloc.last_column = colunaAtual;

/* Registro de tokens */

#define TOKEN(t) do {                           \
    registrarToken(                             \
        #t,                                     \
        yytext,                                 \
        linhaToken,                             \
        colunaToken,                            \
        posicaoToken,                           \
        (size_t)yyleng                          \
    );                                          \
    return t;                                   \
} while (0)

/* Registro de tokens com valor semantico */

#define TOKEN_VALOR(t) do {                     \
    yylval.texto = strdup(yytext);              \
    if (yylval.texto == NULL)                   \
        exit(EXIT_FAILURE);                    \
    TOKEN(t);                                  \
} while (0)

%}

%x COMENTARIO

LETRA       [a-z]
DIGITO      [0-9]

ID          {LETRA}({LETRA}|{DIGITO})*

INTEIRO     {DIGITO}+

REAL        {DIGITO}+","{DIGITO}+

STRING      \"[^\"\n]*\"|\'[^\'\n]*\'

%%

"PROGRAMA"      { TOKEN(PROGRAMA); }

"FIMPROG"       { TOKEN(FIMPROG); }

"INTEIRO"       { TOKEN(TIPO_INTEIRO); }

"REAL"          { TOKEN(TIPO_REAL); }

"LISTAINT"      { TOKEN(LISTAINT); }

"LISTAREAL"     { TOKEN(LISTAREAL); }

"LEIA"          { TOKEN(LEIA); }

"ESCREVA"       { TOKEN(ESCREVA); }

"SE"            { TOKEN(SE); }

"ENTAO"         { TOKEN(ENTAO); }

"SENAO"         { TOKEN(SENAO); }

"FIMSE"         { TOKEN(FIMSE); }

"FACA"|"FAÇA"   { TOKEN(FACA); }

"ENQUANTO"      { TOKEN(ENQUANTO); }

"MA"            { TOKEN(MA); }

"ME"            { TOKEN(ME); }

"IG"            { TOKEN(IG); }

"OU"            { TOKEN(OU); }

"EE"            { TOKEN(EE); }

"NAO"           { TOKEN(NAO); }

":="            { TOKEN(ATRIBUICAO); }

"+"             { TOKEN(SOMA); }

"-"             { TOKEN(SUBTRACAO); }

"*"             { TOKEN(MULTIPLICACAO); }

"/"             { TOKEN(DIVISAO); }

"."             { TOKEN(PONTO); }

","             { TOKEN(VIRGULA); }

"("             { TOKEN(ABRE_PARENTESES); }

")"             { TOKEN(FECHA_PARENTESES); }

"["             { TOKEN(ABRE_COLCHETES); }

"]"             { TOKEN(FECHA_COLCHETES); }

"{"             { BEGIN(COMENTARIO); }

<COMENTARIO>"}" {

    BEGIN(INITIAL);
}

<COMENTARIO>[^}\n]+ {

}

<COMENTARIO>\n {

}

<COMENTARIO><<EOF>> {

    registrarErro(
        ETAPA_LEXICA,
        linhaAtual,
        "Comentario nao encerrado."
    );

    BEGIN(INITIAL);

    return INVALIDO;
}

{REAL} {

    TOKEN_VALOR(NUM_REAL);
}

{INTEIRO} {

    TOKEN_VALOR(NUM_INTEIRO);
}

{STRING} {

    if (yyleng - 2 > 64) {

        registrarErro(
            ETAPA_LEXICA,
            linhaToken,
            "Mensagem excede 64 caracteres."
        );

        TOKEN(INVALIDO);
    }

    TOKEN_VALOR(TEXTO);
}

{ID} {

    if (yyleng > 7) {

        registrarErro(
            ETAPA_LEXICA,
            linhaToken,
            "Identificador muito longo: %s",
            yytext
        );

        TOKEN(INVALIDO);
    }

    TOKEN_VALOR(IDENTIFICADOR);
}

[ \t\r\n]+ {

}

. {

    registrarErro(
        ETAPA_LEXICA,
        linhaToken,
        "Caractere invalido: %s",
        yytext
    );

    TOKEN(INVALIDO);
}

<INITIAL><<EOF>> {

    yylloc.first_line = linhaAtual;
    yylloc.last_line = linhaAtual;

    yylloc.first_column = colunaAtual;
    yylloc.last_column = colunaAtual;

    resultadoGlobal.lexicoConcluido = 1;

    return 0;
}

%%
