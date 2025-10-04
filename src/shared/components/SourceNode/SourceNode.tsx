import React, { memo } from "react";
import cn from "classnames";
import { Handle, Position, useConnection } from "@xyflow/react";

import "./index.css";

import type { SourceDataProps } from "../../types/nodes";
import { Grab, Source } from "../../icons";

type Props = {
    data: SourceDataProps;
    isConnectable: boolean;
};

const SourceNode: React.FC<Props> = ({ data, isConnectable }) => {
    const { id, q, isValidTarget, connectStarted } = data || {};

    const connection = useConnection();

    return (
        <div
            className={cn("nodeItem", {
                valid: connectStarted && isValidTarget,
                invalid: connectStarted && !isValidTarget,
            })}
        >
            <div className="nodeItemWrapper">
                <div className="nodeItemName">
                    <Source />
                    Источник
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

export default memo(SourceNode);
