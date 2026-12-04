
#ifndef RESULTADO_H
#define RESULTADO_H
#include <stddef.h>
typedef enum {
    ETAPA_LEXICA,
    ETAPA_SINTATICA,
    ETAPA_SEMANTICA
} EtapaAnalise;

typedef struct TokenRegistrado {

    char *tipo;
    char *lexema;

    int linha;
    int coluna;

    size_t posicao;
    size_t comprimento;

    struct TokenRegistrado *proximo;

} TokenRegistrado;

typedef struct ErroRegistrado {

    EtapaAnalise etapa;

    int linha;

    char *mensagem;

    struct ErroRegistrado *proximo;

} ErroRegistrado;

typedef struct {

    TokenRegistrado *primeiroToken;
    TokenRegistrado *ultimoToken;

    ErroRegistrado *primeiroErro;
    ErroRegistrado *ultimoErro;

    int quantidadeTokens;
    int quantidadeErros;

    int errosLexicos;
    int errosSintaticos;
    int errosSemanticos;

    int lexicoConcluido;
    int sintaticoExecutado;
    int semanticoExecutado;

    int modoJSON;

} ResultadoCompilacao;

extern ResultadoCompilacao resultadoGlobal;

void inicializarResultado(int modoJSON);

void registrarToken(
    const char *tipo,
    const char *lexema,
    int linha,
    int coluna,
    size_t posicao,
    size_t comprimento
);

void registrarErro(
    EtapaAnalise etapa,
    int linha,
    const char *formato,
    ...
);

void liberarResultado(void);

const char *nomeEtapa(EtapaAnalise etapa);

#endif
