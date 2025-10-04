import React from "react";
import {
    BaseEdge,
    EdgeLabelRenderer,
    getStraightPath,
    useInternalNode,
} from "@xyflow/react";

import "./index.css";
import { getEdgeParams } from "../../utils";
import type { PipeEdgeType } from "../../types/pipes";

const PipeEdge: React.FC<PipeEdgeType> = ({
    id,
    source,
    target,
    markerEnd,
    style,
    data,
}) => {
    const sourceNode = useInternalNode(source);
    const targetNode = useInternalNode(target);

    if (!sourceNode || !targetNode) {
        return null;
    }

    const { sx, sy, tx, ty } = getEdgeParams(sourceNode, targetNode);
    const { length, d, n, q, v, wayQ } = data || {};

    const [edgePath, labelX, labelY] = getStraightPath({
        sourceX: sx,
        sourceY: sy,
        targetX: tx,
        targetY: ty,
    });

    return (
        <>
            <BaseEdge
                id={id}
                path={edgePath}
                style={style}
                className="react-flow__edge-path"
                markerEnd={markerEnd}
            />
            <EdgeLabelRenderer>
                <div
                    style={{
                        transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
                    }}
                    className="pipeEdgeLabel"
                >
                    <p>
                        <span>L: {length} м</span> <span>D: {d} мм</span>
                    </p>
                    <p>
                        <span>Q: {q} л</span> <span>V: {v} л/с</span>
                    </p>
                </div>
            </EdgeLabelRenderer>
        </>
    );
};

export default PipeEdge;
