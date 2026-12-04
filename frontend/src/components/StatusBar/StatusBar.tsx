
import {
    CheckCircle2,
    CircleX,
    CircleDashed,
    LoaderCircle
} from "lucide-react";

import type {
    ResultadoCompilacao,
    StatusAnalise
} from "../../types/compiler";

interface StatusBarProps {

    resultado: ResultadoCompilacao | null;

    compilando: boolean;
}

function Indicador({

    nome,
    status

}: {

    nome: string;

    status?: StatusAnalise;

}) {

    const sucesso = status === "SUCESSO";

    const erro = status === "ERRO";

    const Icone = sucesso

        ? CheckCircle2

        : erro

            ? CircleX

            : CircleDashed;

    return (

        <div
            className="status-indicator"
            title={status ?? "Aguardando compilação"}
        >

            <Icone

                size={15}

                className={
                    sucesso
                        ? "status-success"
                        : erro
                            ? "status-error"
                            : "status-pending"
                }

            />

            <span>{nome}</span>

        </div>
    );
}

export default function StatusBar({

    resultado,
    compilando

}: StatusBarProps) {

    return (

        <footer className="status-bar">

            <div className="status-group">

                <Indicador
                    nome="Léxico"
                    status={
                        resultado?.analiseLexica.status
                    }
                />

                <Indicador
                    nome="Sintático"
                    status={
                        resultado?.analiseSintatica.status
                    }
                />

                <Indicador
                    nome="Semântico"
                    status={
                        resultado?.analiseSemantica.status
                    }
                />

            </div>

            <div className="status-group">

                {compilando ? (

                    <>

                        <LoaderCircle
                            size={14}
                            className="spin"
                        />

                        <span>Compilando...</span>

                    </>

                ) : resultado ? (

                    <>

                        <span>

                            {resultado.analiseLexica.quantidadeTokens}
                            {" tokens"}

                        </span>

                        <span className={
                            resultado.quantidadeErros > 0
                                ? "status-error"
                                : "status-success"
                        }>

                            {resultado.quantidadeErros}
                            {" erros"}

                        </span>

                        <strong className={
                            resultado.sucesso
                                ? "status-success"
                                : "status-error"
                        }>

                            {resultado.sucesso
                                ? "Programa aceito"
                                : "Programa rejeitado"}

                        </strong>

                    </>

                ) : (

                    <span>Pronto para compilar</span>

                )}

            </div>

        </footer>
    );
}
