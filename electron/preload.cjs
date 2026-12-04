
const {
    contextBridge,
    ipcRenderer
} = require("electron");

contextBridge.exposeInMainWorld(
    "alg26",
    {
        compilar: (codigo) => {

            return ipcRenderer.invoke(
                "alg26:compilar",
                codigo
            );
        }
    }
);
