
import { useState } from "react";
import ASTView from "./ASTView";
import LALRView from "./LALRView";
import { Layers } from "lucide-react";

import {
    List,
    GitBranch,
    Table2,
    CircleAlert,
    Braces
} from "lucide-react";

import type {
    ResultadoCompilacao
} from "../../types/compiler";

type Aba =

    | "tokens"
    | "ast"
    | "simbolos"
    | "lalr"
    | "erros"
    | "json";

interface ResultsPanelProps {

    resultado: ResultadoCompilacao | null;

    erro: string | null;

    compilando: boolean;
}

const abas = [

    {
        id: "tokens",
        nome: "Tokens",
        icone: List
    },

    {
        id: "ast",
        nome: "AST",
        icone: GitBranch
    },

    {
        id: "simbolos",
        nome: "Símbolos",
        icone: Table2
    },

    {
        id: "erros",
        nome: "Erros",
        icone: CircleAlert
    },

    {
        id: "json",
        nome: "JSON",
        icone: Braces
    },
    {
    id: "lalr",
    nome: "LALR(1)",
    icone: Layers
},

] as const;

export default function ResultsPanel({

    resultado,
    erro,
    compilando

}: ResultsPanelProps) {

    const [aba, setAba] =
        useState<Aba>("tokens");

    function renderizarConteudo() {

        if (compilando) {

            return (
                <div className="empty-state">
                    Analisando código-fonte...
                </div>
            );
        }

        if (erro) {

            return (
                <div className="execution-error">
                    {erro}
                </div>
            );
        }

        if (!resultado) {

            return (
                <div className="empty-state">
                    Compile o código para visualizar
                    os resultados.
                </div>
            );
        }

        switch (aba) {

            
case "tokens":

    return (

        <table className="data-table">

            <thead>

                <tr>

                    <th>#</th>

                    <th>Linha</th>

                    <th>Coluna</th>

                    <th>Token</th>

                    <th>Lexema</th>

                    <th>Bytes</th>

                </tr>

            </thead>

            <tbody>

                {resultado.analiseLexica.tokens.map(
                    (token, indice) => (

                        <tr key={indice}>

                            <td>{indice + 1}</td>

                            <td>{token.linha}</td>

                            <td>{token.coluna}</td>

                            <td className="token-type">
                                {token.tipo}
                            </td>

                            <td>{token.lexema}</td>

                            <td>{token.comprimento}</td>

                        </tr>
                    )
                )}

            </tbody>

        </table>
    );


            case "ast":

    return (
        <ASTView ast={resultado.ast} />
    );
            case "simbolos":

                if (resultado.analiseSemantica.status ===
                    "NAO_EXECUTADA") {

                    return (
                        <div className="empty-state">
                            Tabela de símbolos indisponível.
                        </div>
                    );
                }

                return (

                    <table className="data-table">

                        <thead>
                            <tr>
                                <th>Nome</th>
                                <th>Tipo</th>
                                <th>Dimensão</th>
                                <th>Linha</th>
                            </tr>
                        </thead>

                        <tbody>

                            {resultado.tabelaSimbolos.map(
                                (simbolo, indice) => (

                                    <tr key={indice}>

                                        <td>{simbolo.nome}</td>

                                        <td>{simbolo.tipo}</td>

                                        <td>
                                            {simbolo.dimensao || "—"}
                                        </td>

                                        <td>{simbolo.linha}</td>

                                    </tr>
                                )
                            )}

                        </tbody>

                    </table>
                );

            case "erros":

                if (resultado.erros.length === 0) {

                    return (
                        <div className="empty-state">
                            Nenhum erro encontrado.
                        </div>
                    );
                }

                return (

                    <div className="error-list">

                        {resultado.erros.map(
                            (erro, indice) => (

                                <div
                                    className="error-item"
                                    key={indice}
                                >

                                    <CircleAlert size={18} />

                                    <div>

                                        <strong>
                                            {erro.etapa}
                                            {" — Linha "}
                                            {erro.linha}
                                        </strong>

                                        <p>
                                            {erro.mensagem}
                                        </p>

                                    </div>

                                </div>
                            )
                        )}

                    </div>
                );

            case "json":

                return (

                    <pre>
                        {JSON.stringify(
                            resultado,
                            null,
                            2
                        )}
                    </pre>
                );

                case "lalr":

                    return (

                        <LALRView
                            registro={resultado.acoesLALR}
                        />

            );
        }
    }

    return (

        <section className="results-panel">

            <nav className="tabs">

                {abas.map(item => {

                    const Icone = item.icone;

                    return (

                        <button

                            key={item.id}

                            className={
                                aba === item.id
                                    ? "tab active"
                                    : "tab"
                            }

                            onClick={() =>
                                setAba(item.id)
                            }

                        >

                            <Icone size={15} />

                            {item.nome}

                            {item.id === "erros" &&
                                resultado &&
                                resultado.quantidadeErros > 0 && (

                                    <span className="error-count">

                                        {resultado.quantidadeErros}

                                    </span>
                                )}

                        </button>
                    );
                })}

            </nav>

            <div className="results-content">

                {renderizarConteudo()}

            </div>

        </section>
    );
}
