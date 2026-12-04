
import {
    useEffect,
    useMemo,
    useState
} from "react";

import {

    ReactFlow,

    Background,

    Controls,

    MiniMap,

    BackgroundVariant,

    useNodesState,

    useEdgesState,

    useReactFlow,

    ReactFlowProvider

} from "@xyflow/react";

import type {
    Edge
} from "@xyflow/react";

import {
    Maximize,
    RotateCcw,
    GitBranch
} from "lucide-react";

import type {
    NoAST
} from "../../types/compiler";

import {

    gerarGrafoAST

} from "../../utils/astGraph";

import type {

    NoGrafoAST,

    CategoriaAST

} from "../../utils/astGraph";

import ASTNode from "./ASTNode";

import "@xyflow/react/dist/style.css";

import "./ASTView.css";

interface ASTViewProps {

    ast: NoAST | null;
}

const nodeTypes = {

    astNode: ASTNode
};

const coresCategorias:
    Record<CategoriaAST, string> = {

    estrutura: "#58a6ff",

    declaracao: "#2dd4bf",

    tipo: "#79c0ff",

    comando: "#ffa657",

    operacao: "#d2a8ff",

    identificador: "#8b949e",

    constante: "#3fb950",

    outro: "#6e7681"
};

function GrafoAST({

    ast

}: {

    ast: NoAST;

}) {

    const grafo = useMemo(

        () => gerarGrafoAST(ast),

        [ast]
    );

    const [

        nodes,

        setNodes,

        onNodesChange

    ] = useNodesState<NoGrafoAST>(grafo.nodes);

    const [

        edges,

        setEdges,

        onEdgesChange

    ] = useEdgesState<Edge>(grafo.edges);

    const [noSelecionado, setNoSelecionado] =
        useState<NoGrafoAST | null>(null);

    const { fitView } = useReactFlow();

    useEffect(() => {

        setNodes(grafo.nodes);

        setEdges(grafo.edges);

        setNoSelecionado(null);

    }, [grafo, setNodes, setEdges]);

    function centralizar() {

        void fitView({

            padding: 0.2,

            duration: 400
        });
    }

    function reorganizar() {

        const novoGrafo =
            gerarGrafoAST(ast);

        setNodes(novoGrafo.nodes);

        setEdges(novoGrafo.edges);

        setNoSelecionado(null);

        requestAnimationFrame(() => {

            centralizar();
        });
    }

    return (

        <div className="ast-view">

            <div className="ast-toolbar">

                <div className="ast-statistics">

                    <GitBranch size={16} />

                    <span>
                        {nodes.length} nós
                    </span>

                    <span>
                        {edges.length} conexões
                    </span>

                </div>

                <div className="ast-actions">

                    <button

                        onClick={centralizar}

                        title="Centralizar árvore"

                    >

                        <Maximize size={15} />

                    </button>

                    <button

                        onClick={reorganizar}

                        title="Restaurar organização"

                    >

                        <RotateCcw size={15} />

                    </button>

                </div>

            </div>

            <div className="ast-canvas">

                <ReactFlow

                    nodes={nodes}

                    edges={edges}

                    nodeTypes={nodeTypes}

                    onNodesChange={onNodesChange}

                    onEdgesChange={onEdgesChange}

                    onNodeClick={(_, node) =>
                        setNoSelecionado(node)
                    }

                    onPaneClick={() =>
                        setNoSelecionado(null)
                    }

                    nodesDraggable={true}

                    nodesConnectable={false}

                    edgesReconnectable={false}

                    elementsSelectable={true}

                    deleteKeyCode={null}

                    minZoom={0.05}

                    maxZoom={2}

                    fitView

                    fitViewOptions={{
                        padding: 0.2
                    }}


                >

                    <Background

                        variant={
                            BackgroundVariant.Dots
                        }

                        gap={20}

                        size={1}

                        color="#30363d"

                    />

                    <Controls

                        showInteractive={false}

                    />

                    <MiniMap<NoGrafoAST>

                        nodeColor={node =>
                            coresCategorias[node.data.categoria]
                        }

                        maskColor="rgba(0,0,0,0.5)"

                        pannable

                        zoomable

                    />

                </ReactFlow>

            </div>

            {noSelecionado && (

                <div className="ast-details">

                    <strong>
                        {noSelecionado.data.tipo}
                    </strong>

                    <span>

                        Valor: {
                            noSelecionado.data.valor
                            ?? "—"
                        }

                    </span>

                    <span>

                        Linha: {
                            noSelecionado.data.linha
                        }

                    </span>

                </div>
            )}

            <div className="ast-legend">

                {Object.entries(
                    coresCategorias
                ).map(([categoria, cor]) => (

                    <div

                        key={categoria}

                        className="ast-legend-item"

                    >

                        <span

                            className="ast-legend-color"

                            style={{
                                background: cor
                            }}

                        />

                        {categoria}

                    </div>
                ))}

            </div>

        </div>
    );
}

export default function ASTView({

    ast

}: ASTViewProps) {

    if (!ast) {

        return (

            <div className="empty-state">

                Árvore sintática indisponível.

            </div>
        );
    }

    return (

        <ReactFlowProvider>

            <GrafoAST ast={ast} />

        </ReactFlowProvider>
    );
}
