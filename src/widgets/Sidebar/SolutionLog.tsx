import React from "react";

import type { NodeData } from "../../shared/types/nodes";
import { useDiagram } from "../../context/DiagramContext";
import {
    countRings,
    getNodeToNodePipes,
    getPipesLength,
    getConnectedSourceFlow,
    calculateNodeFlow,
    calculateRouteFlow,
} from "../../shared/utils/getNodes";
import { PipeEdgeType } from "../../shared/types/pipes";

const SolutionLog = () => {
    const [lengthSum, setLengthSum] = React.useState<string | number>(0);
    const [sourceFlow, setSourceFlow] = React.useState<string | number>(0);
    const [ringsCount, setRingsCount] = React.useState<string | number>(0);
    const [qud, setQud] = React.useState<string | number>(0);

    const [pipesTypeNode, setPipesTypeNode] = React.useState<PipeEdgeType[]>(
        []
    );

    const { edges, nodes, setEdges, setNodes } = useDiagram() || {};

    React.useEffect(() => {
        if (edges && nodes) {
            const allPipesTypeNode = getNodeToNodePipes(nodes, edges);
            const lengthSum = getPipesLength(nodes, edges);
            const ringsCount = countRings(nodes, edges);
            const sourceFlow = getConnectedSourceFlow(nodes, edges);

            const calcNodes = calculateNodeFlow(nodes, edges);
            const calcPipes = calculateRouteFlow(nodes, edges);

            setPipesTypeNode(allPipesTypeNode);
            setLengthSum(lengthSum);
            setRingsCount(ringsCount);
            setSourceFlow(sourceFlow);

            setNodes && setNodes(calcNodes);
            setEdges && setEdges(calcPipes);
        }
    }, []);

    React.useEffect(() => {
        if (sourceFlow && lengthSum) {
            const qud = (+sourceFlow / +lengthSum).toFixed(4);

            setQud(qud);
        }
    }, [sourceFlow, lengthSum]);

    return (
        <div className="solutionLog">
            <div className="solutionLogItem">
                <p className="solutionLogItemTitle">
                    1) Определение базовых данных
                </p>

                <div className="solutionLogText">
                    <p>
                        Сумма длин участков: <span>{lengthSum} м</span>
                    </p>
                    <p>
                        Количество колец: <span>{ringsCount}</span>
                    </p>
                    <p>
                        Q путевое: <span>{sourceFlow} л</span>
                    </p>
                </div>
            </div>

            <div className="solutionLogItem">
                <p className="solutionLogItemTitle">2) Путевые расходы</p>

                <table className="solutionLogTable">
                    <thead>
                        <tr>
                            <th>№ участка</th>
                            <th>Длина участка, м</th>
                            <th>Q удельное, л/с</th>
                            <th>Q путевое, л/с</th>
                        </tr>
                    </thead>

                    <tbody>
                        {pipesTypeNode?.map((data, index) => {
                            const {
                                data: pipeData,
                                source,
                                target,
                                id,
                            } = data || {};
                            const { length } = pipeData || {};

                            const isFirstRow = index === 0;
                            const rowSpan = pipesTypeNode.length;

                            return (
                                <tr key={id}>
                                    <td>
                                        {source}-{target}
                                    </td>
                                    <td>{length}</td>

                                    {isFirstRow && (
                                        <td rowSpan={rowSpan}>{qud}</td>
                                    )}

                                    <td>{(+length * +qud).toFixed(2)}</td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            <div className="solutionLogItem">
                <p className="solutionLogItemTitle">3) Узловые расходы</p>

                <table className="solutionLogTable">
                    <thead>
                        <tr>
                            <th>№ узла</th>
                            <th>Номера участков, примыкающих к узлу</th>
                            <th>Q путевое, л/с</th>
                            <th>Q узловое, л/с</th>
                        </tr>
                    </thead>

                    <tbody>
                        {nodes
                            ?.filter((item) => item.type === "node")
                            .map((node) => {
                                const { data } = node as NodeData;
                                const { nodeQ, linkedPlaces } = data;

                                return (
                                    <tr key={node.id}>
                                        <td>{node.id}</td>

                                        <td>
                                            {linkedPlaces.map(
                                                (place) => `${place.source}-${place.target}, `
                                            )}
                                        </td>

                                        <td>{(nodeQ * 2).toFixed(2)}</td>

                                        <td>{nodeQ.toFixed(2)}</td>
                                    </tr>
                                );
                            })}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default SolutionLog;
