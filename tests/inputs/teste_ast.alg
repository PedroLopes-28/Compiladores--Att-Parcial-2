PROGRAMA {teste completo}

    INTEIRO x, y.
    REAL media.
    LISTAINT vetor[10].

    LEIA x, y.

    media := (x + y) / 2.

    vetor[0] := x.

    SE x MA y
    ENTAO
        ESCREVA "x maior", x.
    SENAO
        ESCREVA "y maior", y.
    FIMSE

    FACA
        x := x - 1.
    ENQUANTO x MA 0

FIMPROG