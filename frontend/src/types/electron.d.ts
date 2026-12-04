
import type {
    ResultadoCompilacao
} from "./compiler";

declare global {

    interface Window {

        alg26: {

            compilar: (
                codigo: string
            ) => Promise<ResultadoCompilacao>;
        };
    }
}

export {};
