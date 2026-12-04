const {
    extrairAcoesLALR
} = require("./lalrTrace.cjs");
const {
    app,
    BrowserWindow,
    ipcMain
} = require("electron");

const path = require("node:path");

const {
    spawn
} = require("node:child_process");

const modoDev = process.argv.includes("--dev");

const caminhoCompilador = path.join(
    __dirname,
    "..",
    "compiler",
    "build",
    "alg26"
);

function criarJanela() {

    const janela = new BrowserWindow({

        width: 1400,
        height: 900,

        minWidth: 900,
        minHeight: 600,

        title: "Alg26 IDE",

        webPreferences: {

            preload: path.join(
                __dirname,
                "preload.cjs"
            ),

            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true
        }
    });

    if (modoDev) {

        janela.loadURL(
            "http://127.0.0.1:5173"
        );

    } else {

        janela.loadFile(
            path.join(
                __dirname,
                "..",
                "frontend",
                "dist",
                "index.html"
            )
        );
    }
}

function compilarCodigo(codigo) {

    return new Promise((resolve, reject) => {

        if (typeof codigo !== "string") {

            reject(new Error(
                "Codigo-fonte invalido."
            ));

            return;
        }

        if (Buffer.byteLength(codigo, "utf8") > 1024 * 1024) {

            reject(new Error(
                "Codigo-fonte excede o limite de 1 MB."
            ));

            return;
        }

        
        const processo = spawn(
            caminhoCompilador,
            ["--json", "--debug"],
            {
                shell: false,

                stdio: ["pipe", "pipe", "pipe"],

                env: {
                    ...process.env,
                    LC_ALL: "C"
                }
            }
        );

        let stdout = "";
        let stderr = "";

        let expirou = false;
        let excedeuSaida = false;

        processo.stdout.setEncoding("utf8");
        processo.stderr.setEncoding("utf8");

        const timeout = setTimeout(() => {

            expirou = true;

            processo.kill("SIGKILL");

        }, 10000);

        processo.stdout.on("data", (dados) => {

            stdout += dados;

            if (stdout.length > 20 * 1024 * 1024) {

                excedeuSaida = true;

                processo.kill("SIGKILL");
            }
        });

        processo.stderr.on("data", dados => {

                const LIMITE_TRACE = 20 * 1024 * 1024;

                if (stderr.length < LIMITE_TRACE) {

                    stderr += dados.toString().slice(
                        0,
                        LIMITE_TRACE - stderr.length
                    );
                }
            });

        processo.on("error", (erro) => {

            clearTimeout(timeout);

            reject(new Error(
                "Falha ao executar o compilador: " +
                erro.message
            ));
        });

        processo.stdin.on("error", () => {
            // O evento close tratara falhas do processo.
        });

        processo.on("close", (codigoSaida, sinal) => {

            clearTimeout(timeout);

            if (expirou) {

                reject(new Error(
                    "Tempo limite de compilacao excedido."
                ));

                return;
            }

            if (excedeuSaida) {

                reject(new Error(
                    "Saida do compilador muito grande."
                ));

                return;
            }

            if (sinal) {

                reject(new Error(
                    "Compilador interrompido: " + sinal
                ));

                return;
            }

            try {

                const resultado = JSON.parse(stdout);

                if (typeof resultado.sucesso !== "boolean") {

                    throw new Error(
                        "Estrutura JSON invalida."
                    );
                }
                resultado.acoesLALR = extrairAcoesLALR(
                        stderr,
                        resultado
                    );

                resolve(resultado);

            } catch (erro) {

                reject(new Error(
                    "Resposta invalida do compilador.\n" +
                    "Codigo de saida: " + codigoSaida + "\n" +
                    "stderr: " + stderr + "\n" +
                    "Erro: " + erro.message
                ));
            }
        });

        processo.stdin.end(codigo, "utf8");
    });
}

ipcMain.handle(
    "alg26:compilar",

    async (_evento, codigo) => {

        return await compilarCodigo(codigo);
    }
);

app.whenReady().then(() => {

    criarJanela();

    app.on("activate", () => {

        if (BrowserWindow.getAllWindows().length === 0) {

            criarJanela();
        }
    });
});

app.on("window-all-closed", () => {

    if (process.platform !== "darwin") {

        app.quit();
    }
});
