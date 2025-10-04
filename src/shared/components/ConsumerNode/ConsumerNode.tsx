import React, { memo } from "react";
import cn from "classnames";
import { Handle, Position, useConnection } from "@xyflow/react";

import "./index.css";

import type { ConsumerDataProps } from "../../types/nodes";
import { Consumer, Grab } from "../../icons";

type Props = {
    data: ConsumerDataProps;
    isConnectable: boolean;
};

const ConsumerNode: React.FC<Props> = ({ data, isConnectable }) => {
    const { id, q, isValidTarget, connectStarted } = data || {};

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
                    <Consumer />
                    Потребитель
                </div>

                <span className="nodeItemGrab">
                    <Grab />
                </span>
            </div>

            <div className="nodeItemPoints">
                {(isTarget || !connection.inProgress) && (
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
                    <p className="nodeItemPointName">Потребление:</p>

                    <p className="nodeItemPointValue">{q} л</p>
                </div>
            </div>
        </div>
    );
};

export default memo(ConsumerNode);
