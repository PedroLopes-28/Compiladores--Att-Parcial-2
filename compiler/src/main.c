
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

#include "ast.h"
#include "tabela_simbolos.h"
#include "semantico.h"
#include "resultado.h"
#include "json.h"
#include "sintatico.tab.h"

extern FILE *yyin;

extern int yylex(void);

extern NoAST *raizAST;

static void liberarValorToken(int token)
{
    if (token == IDENTIFICADOR ||
        token == NUM_INTEIRO ||
        token == NUM_REAL ||
        token == TEXTO) {

        free(yylval.texto);
    }
}

int main(int argc, char *argv[])
{
    int apenasLexico = 0;
    int debug = 0;

    int mostrarAST = 0;
    int mostrarSimbolos = 0;

    int modoJSON = 0;

    const char *arquivo = NULL;

    for (int i = 1; i < argc; i++) {

        if (strcmp(argv[i], "--lexico") == 0)
            apenasLexico = 1;

        else if (strcmp(argv[i], "--debug") == 0)
            debug = 1;

        else if (strcmp(argv[i], "--ast") == 0)
            mostrarAST = 1;

        else if (strcmp(argv[i], "--simbolos") == 0)
            mostrarSimbolos = 1;

        else if (strcmp(argv[i], "--json") == 0)
            modoJSON = 1;

        else if (strcmp(argv[i], "--completo") == 0) {

            mostrarAST = 1;
            mostrarSimbolos = 1;
        }

        else
            arquivo = argv[i];
    }

    inicializarResultado(modoJSON);

    TabelaSimbolos tabela;

    inicializarTabela(&tabela);

    if (arquivo != NULL) {

        yyin = fopen(arquivo, "r");

        if (yyin == NULL) {

            perror("Erro ao abrir arquivo");

            liberarTabela(&tabela);
            liberarResultado();

            return EXIT_FAILURE;
        }
    }

        yydebug = debug;

    int resultado = 0;

    /* Analise exclusivamente lexica */

    if (apenasLexico) {

        int token;

        while ((token = yylex()) != 0) {

            if (token == INVALIDO)
                resultado = 1;

            liberarValorToken(token);
        }

    } else {

        /* Analise sintatica */

        resultadoGlobal.sintaticoExecutado = 1;

        resultado = yyparse();

        /*
         * Caso o parser tenha interrompido a
         * analise, termina a leitura dos tokens.
         */

        if (resultado != 0 &&
            !resultadoGlobal.lexicoConcluido) {

            int token;

            while ((token = yylex()) != 0) {
                liberarValorToken(token);
            }
        }

        /* AST e analise semantica */

        if (resultado == 0 &&
            resultadoGlobal.errosLexicos == 0) {

            if (mostrarAST && !modoJSON) {

                printf("\n====================\n");
                printf("ARVORE SINTATICA AST\n");
                printf("====================\n\n");

                imprimirAST(raizAST, 0);
            }

            resultadoGlobal.semanticoExecutado = 1;

            if (!construirTabela(
                    &tabela,
                    raizAST
                )) {

                resultado = 1;
            }

            if (mostrarSimbolos && !modoJSON)
                imprimirTabela(&tabela);

            if (resultado == 0) {

                if (!analisarSemantica(
                        raizAST,
                        &tabela
                    )) {

                    resultado = 1;
                }
            }
        }
    }

    if (resultadoGlobal.quantidadeErros > 0)
        resultado = 1;

    /* Exportacao ou impressao convencional */

    if (modoJSON) {

        exportarJSON(
            &resultadoGlobal,
            raizAST,
            &tabela,
            resultado == 0
        );

    } else {

        if (resultado == 0)
            printf("\nAnalise concluida com sucesso.\n");
        else
            printf("\nPrograma rejeitado.\n");
    }

    /* Liberacao de memoria */

    liberarTabela(&tabela);

    liberarAST(raizAST);
    raizAST = NULL;

    liberarResultado();

    if (arquivo != NULL)
        fclose(yyin);

    return resultado == 0
        ? EXIT_SUCCESS
        : EXIT_FAILURE;
}
