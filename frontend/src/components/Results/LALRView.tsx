
import { useState } from "react";

import {

    ChevronLeft,

    ChevronRight,

    SkipBack,

    SkipForward,

    List,

    Layers

} from "lucide-react";

import type {

    RegistroLALR,

    PassoLALR

} from "../../types/compiler";

import "./LALRView.css";

interface LALRViewProps {

    registro?: RegistroLALR;
}

type ModoVisualizacao =

    | "tabela"

    | "passos";


function obterEntrada(

    registro: RegistroLALR,

    passo: PassoLALR

): string[] {

    return registro.tokens.slice(
        passo.indiceEntrada
    );
}


function VisualizacaoLALR({

    registro

}: {

    registro: RegistroLALR;

}) {

    const [modo, setModo] =
        useState<ModoVisualizacao>("tabela");

    const [indice, setIndice] =
        useState(0);

    const passos = registro.passos;

    const indiceAtual = Math.min(
        indice,
        Math.max(0, passos.length - 1)
    );

    const passoAtual = passos[indiceAtual];

    const total = passos.length;

    const deslocamentos = passos.filter(
        passo => passo.tipo === "DESLOCAMENTO"
    ).length;

    const reducoes = passos.filter(
        passo => passo.tipo === "REDUCAO"
    ).length;

    function abrirPasso(indice: number) {

        setIndice(indice);

        setModo("passos");
    }

    function renderizarTabela() {

        return (

            <div className="lalr-table-container">

                <table className="data-table lalr-table">

                    <thead>

                        <tr>

                            <th>#</th>

                            <th>Pilha</th>

                            <th>Entrada</th>

                            <th>Ação</th>

                            <th>GOTO</th>

                            <th>Produção</th>

                        </tr>

                    </thead>

                    <tbody>

                        {passos.map((passo, i) => (

                            <tr

                                key={passo.passo}

                                onClick={() =>
                                    abrirPasso(i)
                                }

                            >

                                <td>
                                    {passo.passo}
                                </td>

                                <td className="lalr-stack-text">

                                    {passo.pilha.join(" ")}

                                </td>

                                <td className="lalr-input-text">

                                    {obterEntrada(
                                        registro,
                                        passo
                                    ).join(" ") || "—"}

                                </td>

                                <td>

                                    <span className={
                                        `lalr-action ${passo.tipo}`
                                    }>

                                        {passo.acao}

                                    </span>

                                </td>

                                <td>

                                    {passo.goto ?? "—"}

                                </td>

                                <td className="lalr-production">

                                    {passo.producao ?? "—"}

                                </td>

                            </tr>
                        ))}

                    </tbody>

                </table>

            </div>
        );
    }

    function renderizarPasso() {

        if (!passoAtual) {

            return (

                <div className="empty-state">

                    Nenhuma ação disponível.

                </div>
            );
        }

        const entrada = obterEntrada(
            registro,
            passoAtual
        );

        return (

            <div className="lalr-step-view">

                <div className="lalr-step-navigation">

                    <button

                        title="Primeira ação"

                        disabled={indiceAtual === 0}

                        onClick={() => setIndice(0)}

                    >

                        <SkipBack size={16} />

                    </button>

                    <button

                        title="Ação anterior"

                        disabled={indiceAtual === 0}

                        onClick={() =>
                            setIndice(indiceAtual - 1)
                        }

                    >

                        <ChevronLeft size={18} />

                    </button>

                    <span>

                        Passo {indiceAtual + 1} de {total}

                    </span>

                    <button

                        title="Próxima ação"

                        disabled={
                            indiceAtual >= total - 1
                        }

                        onClick={() =>
                            setIndice(indiceAtual + 1)
                        }

                    >

                        <ChevronRight size={18} />

                    </button>

                    <button

                        title="Última ação"

                        disabled={
                            indiceAtual >= total - 1
                        }

                        onClick={() =>
                            setIndice(total - 1)
                        }

                    >

                        <SkipForward size={16} />

                    </button>

                </div>

                <input

                    className="lalr-progress"

                    type="range"

                    min={0}

                    max={Math.max(0, total - 1)}

                    value={indiceAtual}

                    onChange={evento =>
                        setIndice(
                            Number(evento.target.value)
                        )
                    }

                    aria-label="Selecionar ação LALR"

                />

                <div className="lalr-section">

                    <h3>Pilha antes da ação</h3>

                    <div className="lalr-stack">

                        {passoAtual.pilha.map(
                            (elemento, i) => (

                                <span

                                    key={i}

                                    className={

                                        i % 2 === 0

                                            ? "lalr-state"

                                            : "lalr-symbol"
                                    }

                                >

                                    {elemento}

                                </span>
                            )
                        )}

                    </div>

                    <div className="lalr-stack-caption">

                        Base → Topo

                    </div>

                </div>

                <div className="lalr-section">

                    <h3>Entrada restante</h3>

                    <div className="lalr-input">

                        {entrada.map((token, i) => (

                            <span

                                key={i}

                                className={

                                    i === 0

                                        ? "lalr-lookahead"

                                        : "lalr-token"
                                }

                            >

                                {token}

                            </span>
                        ))}

                        {entrada.length === 0 && (

                            <span>Entrada consumida</span>

                        )}

                    </div>

                </div>

                <div className="lalr-section">

                    <h3>Ação executada</h3>

                    <span className={
                        `lalr-action ${passoAtual.tipo}`
                    }>

                        {passoAtual.acao}

                    </span>

                    <p>{passoAtual.descricao}</p>

                    {passoAtual.producao && (

                        <div className="lalr-rule">

                            {passoAtual.producao}

                        </div>
                    )}

                    {passoAtual.goto !== null && (

                        <p>

                            GOTO: {passoAtual.goto}

                        </p>
                    )}

                </div>

            </div>
        );
    }

    return (

        <div className="lalr-view">

            <div className="lalr-toolbar">

                <div className="lalr-statistics">

                    <span>{total} ações</span>

                    <span>{deslocamentos} shifts</span>

                    <span>{reducoes} reduções</span>

                </div>

                <div className="lalr-mode">

                    <button

                        className={
                            modo === "tabela"
                                ? "active"
                                : ""
                        }

                        onClick={() =>
                            setModo("tabela")
                        }

                    >

                        <List size={14} />

                        Tabela

                    </button>

                    <button

                        className={
                            modo === "passos"
                                ? "active"
                                : ""
                        }

                        onClick={() =>
                            setModo("passos")
                        }

                    >

                        <Layers size={14} />

                        Passos

                    </button>

                </div>

            </div>

            {!registro.completo && (

                <div className="lalr-warning">

                    Registro incompleto: {registro.aviso}

                </div>
            )}

            {modo === "tabela"

                ? renderizarTabela()

                : renderizarPasso()
            }

            <div className="lalr-legend">

                <span className="DESLOCAMENTO">

                    eN — Deslocamento

                </span>

                <span className="REDUCAO">

                    RN — Redução

                </span>

                <span className="ACEITACAO">

                    Aceitação

                </span>

                <span className="ERRO">

                    Erro

                </span>

            </div>

        </div>
    );
}

export default function LALRView({

    registro

}: LALRViewProps) {

    if (!registro || !registro.passos.length) {

        return (

            <div className="empty-state">

                {registro?.aviso ??
                    "Registro de ações indisponível."}

            </div>
        );
    }

    return (

        <VisualizacaoLALR registro={registro} />

    );
}
