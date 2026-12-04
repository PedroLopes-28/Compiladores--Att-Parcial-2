
import type { ResultadoCompilacao } from "../types/compiler";

export async function compilarCodigo(
    codigo: string
): Promise<ResultadoCompilacao> {

    if (!window.alg26) {
        throw new Error(
            "Abra a aplicação pelo Electron."
        );
    }

    return await window.alg26.compilar(codigo);
}
