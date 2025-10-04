import React, { createContext, useContext } from "react";
import { PipeEdgeDataType, PipeEdgeType } from "../shared/types/pipes";
import {
    OnEdgesChange,
    OnNodesChange,
    useEdgesState,
    useNodesState,
} from "@xyflow/react";

import type {
    ConsumerData,
    ConsumerDataProps,
    NodeData,
    NodeDataProps,
    SourceData,
    SourceDataProps,
} from "../shared/types/nodes";

type DiagramContextProps = {
    edges: PipeEdgeType[] | null;
    setEdges: React.Dispatch<React.SetStateAction<PipeEdgeType[]>>;
    onEdgesChange: OnEdgesChange<PipeEdgeType>;
    nodes: (ConsumerData | SourceData | NodeData)[] | null;
    setNodes: React.Dispatch<
        React.SetStateAction<(ConsumerData | SourceData | NodeData)[]>
    >;
    onNodesChange: OnNodesChange<ConsumerData | SourceData | NodeData>;
    exportDiagram: () => void;
    importDiagram: (file: File) => void;
    updateEdgeById: (id: string, newData: PipeEdgeDataType) => void;
    updateNodeById: (
        id: string,
        newData: SourceDataProps | ConsumerDataProps | NodeDataProps
    ) => void;
};

const DiagramContext = createContext<DiagramContextProps | null>(null);

export const DiagramProvider = ({
    children,
}: {
    children: React.ReactNode;
}) => {
    const [nodes, setNodes, onNodesChange] = useNodesState<
        ConsumerData | SourceData | NodeData
    >([]);
    const [edges, setEdges, onEdgesChange] = useEdgesState<PipeEdgeType>([]);

    const updateEdgeById = React.useCallback(
        (id: string, newData: Partial<PipeEdgeDataType>) => {
            setEdges((prevEdges) => {
                const index = prevEdges.findIndex((edge) => edge.id === id);
                if (index === -1) return prevEdges;

                const updatedEdges = [...prevEdges];
                updatedEdges[index] = {
                    ...prevEdges[index],
                    data: { ...prevEdges[index].data, ...newData },
                };

                return updatedEdges;
            });
        },
        [setEdges]
    );

    const updateNodeById = React.useCallback(
        (
            id: string,
            newData: Partial<
                SourceDataProps | ConsumerDataProps | NodeDataProps
            >
        ) => {
            setNodes((prevNodes) => {
                const index = prevNodes.findIndex((edge) => edge.id === id);
                if (index === -1) return prevNodes;

                const updatedNodes = [...prevNodes];
                updatedNodes[index] = {
                    ...prevNodes[index],
                    data: { ...prevNodes[index].data, ...newData },
                };

                return updatedNodes;
            });
        },
        [setEdges]
    );

    const exportDiagram = () => {
        const diagramData = JSON.stringify(
            { nodes: nodes || [], edges: edges || [] },
            null,
            2
        );
        const blob = new Blob([diagramData], { type: "application/json" });
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = "uvyazka_diagram.json";
        link.click();
    };

    const importDiagram = (file: File) => {
        const reader = new FileReader();
        reader.onload = (e) => {
            const content = e.target?.result as string;
            try {
                const { nodes: importedNodes, edges: importedEdges } =
                    JSON.parse(content);
                setNodes(importedNodes || []);
                setEdges(importedEdges || []);
            } catch (error) {
                alert("Invalid JSON file format");
            }
        };
        reader.readAsText(file);
    };

    return (
        <DiagramContext.Provider
            value={{
                edges,
                setEdges,
                onEdgesChange,
                nodes,
                setNodes,
                onNodesChange,
                exportDiagram,
                importDiagram,
                updateEdgeById,
                updateNodeById,
            }}
        >
            {children}
        </DiagramContext.Provider>
    );
};

export default DiagramContext;

export const useDiagram = () => {
    return useContext(DiagramContext);
};
