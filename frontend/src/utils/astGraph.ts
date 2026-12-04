
import dagre from "@dagrejs/dagre";

import type {
    Node,
    Edge
} from "@xyflow/react";

import type {
    NoAST
} from "../types/compiler";

export type CategoriaAST =
    | "estrutura"
    | "declaracao"
    | "tipo"
    | "comando"
    | "operacao"
    | "identificador"
    | "constante"
    | "outro";

export type DadosNoAST = {

    tipo: string;

    valor: string | null;

    linha: number;

    categoria: CategoriaAST;

    possuiPai: boolean;

    possuiFilhos: boolean;
};

export type NoGrafoAST =
    Node<DadosNoAST, "astNode">;

export const LARGURA_NO = 200;

export const ALTURA_NO = 90;

/* Classificacao exclusivamente visual */

export function obterCategoria(
    tipo: string
): CategoriaAST {

    switch (tipo) {

        case "PROGRAMA":
        case "BLOCO":

            return "estrutura";

        case "DECLARACAO":
        case "DECLARACAO_VETOR":

            return "declaracao";

        case "TIPO_INTEIRO":
        case "TIPO_REAL":
        case "TIPO_LISTAINT":
        case "TIPO_LISTAREAL":
        case "LISTAINT":
        case "LISTAREAL":

            return "tipo";

        case "ATRIBUICAO":
        case "LEIA":
        case "ESCREVA":
        case "SE":
        case "FACA":

            return "comando";

        case "SOMA":
        case "SUBTRACAO":
        case "MULTIPLICACAO":
        case "DIVISAO":
        case "MA":
        case "ME":
        case "IG":
        case "MAIOR":
        case "MENOR":
        case "IGUAL":
        case "OU":
        case "EE":
        case "NAO":

            return "operacao";

        case "IDENTIFICADOR":
        case "ACESSO_VETOR":

            return "identificador";

        case "NUM_INTEIRO":
        case "NUM_REAL":
        case "TEXTO":

            return "constante";

        default:

            return "outro";
    }
}

/* Converte a AST em nos e conexoes */

export function gerarGrafoAST(
    raiz: NoAST
): {

    nodes: NoGrafoAST[];

    edges: Edge[];

} {

    const nodes: NoGrafoAST[] = [];

    const edges: Edge[] = [];

    function visitar(

        no: NoAST,

        id: string,

        paiId?: string

    ) {

        nodes.push({

            id,

            type: "astNode",

            position: {
                x: 0,
                y: 0
            },

            data: {

                tipo: no.tipo,

                valor: no.valor,

                linha: no.linha,

                categoria:
                    obterCategoria(no.tipo),

                possuiPai:
                    paiId !== undefined,

                possuiFilhos:
                    no.filhos.length > 0
            }
        });

        if (paiId !== undefined) {

            edges.push({

                id: `${paiId}-${id}`,

                source: paiId,

                target: id,

                type: "smoothstep",

                animated: false,

                style: {
                    stroke: "#6e7681",
                    strokeWidth: 1.5
                }
            });
        }

        no.filhos.forEach(

            (filho, indice) => {

                visitar(

                    filho,

                    `${id}-${indice}`,

                    id
                );
            }
        );
    }

    visitar(raiz, "raiz");

    return organizarGrafo(nodes, edges);
}

/* Organiza automaticamente as posicoes */

function organizarGrafo(

    nodes: NoGrafoAST[],

    edges: Edge[]

) {

    const grafo = new dagre.graphlib.Graph();

    grafo.setDefaultEdgeLabel(() => ({}));

    grafo.setGraph({

        rankdir: "TB",

        nodesep: 35,

        ranksep: 70,

        marginx: 30,

        marginy: 30
    });

    for (const node of nodes) {

        grafo.setNode(node.id, {

            width: LARGURA_NO,

            height: ALTURA_NO
        });
    }

    for (const edge of edges) {

        grafo.setEdge(

            edge.source,

            edge.target
        );
    }

    dagre.layout(grafo);

    const nodesOrganizados = nodes.map(

        node => {

            const posicao =
                grafo.node(node.id);

            return {

                ...node,

                position: {

                    x: posicao.x -
                        LARGURA_NO / 2,

                    y: posicao.y -
                        ALTURA_NO / 2
                }
            };
        }
    );

    return {

        nodes: nodesOrganizados,

        edges
    };
}
