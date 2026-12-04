
import { useState } from "react";

import type {
    ResultadoCompilacao
} from "../types/compiler";

import {
    compilarCodigo
} from "../services/compilerService";

export function useCompiler() {

    const [resultado, setResultado] =
        useState<ResultadoCompilacao | null>(null);

    const [compilando, setCompilando] =
        useState(false);

    const [erro, setErro] =
        useState<string | null>(null);

    async function compilar(codigo: string) {

        if (compilando)
            return;

        setCompilando(true);
        setErro(null);
        setResultado(null);

        try {

            const resposta =
                await compilarCodigo(codigo);

            setResultado(resposta);

        } catch (erro) {

            setErro(
                erro instanceof Error
                    ? erro.message
                    : String(erro)
            );

        } finally {

            setCompilando(false);
        }
    }

    function limparResultado() {

        setResultado(null);
        setErro(null);
    }

    return {
        resultado,
        compilando,
        erro,
        compilar,
        limparResultado
    };
}
