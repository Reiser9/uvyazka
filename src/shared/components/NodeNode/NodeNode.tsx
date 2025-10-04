import React, { memo } from "react";
import cn from "classnames";
import { Handle, Position, useConnection } from "@xyflow/react";

import "./index.css";

import type { NodeDataProps } from "../../types/nodes";
import { Grab, Node } from "../../icons";

type Props = {
    data: NodeDataProps;
    isConnectable: boolean;
};

const NodeNode: React.FC<Props> = ({ data, isConnectable }) => {
    const { id, q, z, isValidTarget, connectStarted, number } = data || {};

    const connection = useConnection();

    const isTarget = connection.inProgress && connection.fromNode.id !== id;

    return (
        <div
            className={cn("nodeItem", {
                valid: connectStarted && isValidTarget,
                invalid: connectStarted && !isValidTarget,
            })}
        >
            <div className="nodeItemWrapper">
                <div className="nodeItemName">
                    <Node />
                    Узел
                </div>

                <span className="nodeItemGrab">
                    <Grab />
                </span>
            </div>

            <div className="nodeItemPoints">
                {!connection.inProgress && (
                    <Handle
                        className="customHandle"
                        position={Position.Right}
                        type="source"
                    />
                )}

                {(!connection.inProgress || isTarget) && (
                    <Handle
                        className="customHandle"
                        position={Position.Left}
                        type="target"
                        isConnectableStart={false}
                    />
                )}

                <div className="nodeItemPoint">
                    <p className="nodeItemPointName">ID:</p>

                    <p className="nodeItemPointValue">{id}</p>
                </div>

                <div className="nodeItemPoint">
                    <p className="nodeItemPointName">Номер узла:</p>

                    <p className="nodeItemPointValue">{number}</p>
                </div>

                <div className="nodeItemPoint">
                    <p className="nodeItemPointName">Потребление:</p>

                    <p className="nodeItemPointValue">{q} л</p>
                </div>

                <div className="nodeItemPoint">
                    <p className="nodeItemPointName">Геодезическая отметка:</p>

                    <p className="nodeItemPointValue">{z} м</p>
                </div>
            </div>
        </div>
    );
};

export default memo(NodeNode);
