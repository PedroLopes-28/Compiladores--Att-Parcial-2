
export type StatusAnalise =
    | "SUCESSO"
    | "ERRO"
    | "NAO_EXECUTADA"
    | "INCOMPLETA";

export type EtapaAnalise =
    | "LEXICA"
    | "SINTATICA"
    | "SEMANTICA";


export type TipoAcaoLALR =

    | "DESLOCAMENTO"

    | "REDUCAO"

    | "ACEITACAO"

    | "ERRO";


export interface PassoLALR {

    passo: number;

    tipo: TipoAcaoLALR;

    acao: string;

    pilha: string[];

    indiceEntrada: number;

    goto: number | null;

    producao: string | null;

    descricao: string;
}


export interface RegistroLALR {

    tokens: string[];

    passos: PassoLALR[];

    completo: boolean;

    aviso: string | null;
}


export interface Token {

    tipo: string;

    lexema: string;

    linha: number;

    coluna: number;

    posicao: number;

    comprimento: number;
}

export interface ErroCompilacao {

    etapa: EtapaAnalise;

    linha: number;

    mensagem: string;
}

export interface Simbolo {

    nome: string;

    tipo: string;

    dimensao: number;

    linha: number;
}

export interface NoAST {

    tipo: string;

    valor: string | null;

    linha: number;

    filhos: NoAST[];
}

export interface AnaliseLexica {

    status: StatusAnalise;

    quantidadeTokens: number;

    quantidadeErros: number;

    tokens: Token[];
}

export interface AnaliseEtapa {

    status: StatusAnalise;

    quantidadeErros: number;
}

export interface ResultadoCompilacao {

    sucesso: boolean;

    analiseLexica: AnaliseLexica;

    analiseSintatica: AnaliseEtapa;

    analiseSemantica: AnaliseEtapa;

    quantidadeErros: number;

    erros: ErroCompilacao[];

    tabelaSimbolos: Simbolo[];

    ast: NoAST | null;
    
    acoesLALR?: RegistroLALR;
}
