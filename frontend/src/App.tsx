
import { useState } from "react";

import Header from "./components/Header/Header";

import CodeEditor from "./components/Editor/CodeEditor";

import ResultsPanel from "./components/Results/ResultsPanel";

import StatusBar from "./components/StatusBar/StatusBar";

import { useCompiler } from "./hooks/useCompiler";

import "./App.css";

const codigoInicial = `PROGRAMA {Exemplo Alg26}

    INTEIRO x, y.
    REAL media.

    x := 10.
    y := 20.

    media := (x + y) / 2,0.

    ESCREVA "Media: ", media.

FIMPROG`;

function App() {

    const [codigo, setCodigo] =
        useState(codigoInicial);

    const {

        resultado,
        compilando,
        erro,
        compilar,
        limparResultado

    } = useCompiler();

    function alterarCodigo(novoCodigo: string) {

        setCodigo(novoCodigo);

        limparResultado();
    }

    return (

        <main className="app">

            <Header

                compilando={compilando}

                onCompilar={() =>
                    compilar(codigo)
                }

            />

            <div className="workspace">

                <CodeEditor

                    codigo={codigo}

                    onChange={alterarCodigo}

                    erros={resultado?.erros ?? []}

                    tokens={resultado?.analiseLexica.tokens ?? []}

                    compilando={compilando}

                />

                <ResultsPanel

                    resultado={resultado}

                    erro={erro}

                    compilando={compilando}

                />

            </div>

            <StatusBar

                resultado={resultado}

                compilando={compilando}

            />

        </main>
    );
}

export default App;
