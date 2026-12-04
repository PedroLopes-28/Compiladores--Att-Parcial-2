
import { memo } from "react";

import {
    Handle,
    Position
} from "@xyflow/react";

import type {
    NodeProps
} from "@xyflow/react";

import type {
    NoGrafoAST
} from "../../utils/astGraph";

function ASTNode({

    data,

    selected

}: NodeProps<NoGrafoAST>) {

    return (

        <div

            className={`
                ast-node
                ast-node-${data.categoria}
                ${selected ? "ast-node-selected" : ""}
            `}

        >

            {data.possuiPai && (

                <Handle

                    type="target"

                    position={Position.Top}

                    isConnectable={false}

                />
            )}

            <div className="ast-node-type">

                {data.tipo}

            </div>

            <div

                className="ast-node-value"

                title={data.valor ?? undefined}

            >

                {data.valor ?? "—"}

            </div>

            <div className="ast-node-line">

                Linha {data.linha}

            </div>

            {data.possuiFilhos && (

                <Handle

                    type="source"

                    position={Position.Bottom}

                    isConnectable={false}

                />
            )}

        </div>
    );
}

export default memo(ASTNode);
