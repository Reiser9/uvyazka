import React, { useCallback, useRef } from "react";
import {
    ReactFlow,
    MiniMap,
    Controls,
    Background,
    addEdge,
    type OnConnect,
    type Node,
    MarkerType,
    useReactFlow,
    OnConnectStartParams,
} from "@xyflow/react";

import "@xyflow/react/dist/style.css";

import type { PipeEdgeType } from "../../shared/types/pipes";
import type {
    ConsumerData,
    NodeData,
    SourceData,
} from "../../shared/types/nodes";
import { useDnD } from "../../context/DnDContext";
import { useDiagram } from "../../context/DiagramContext";
import { PipeEdge } from "../../shared/components/PipeEdge";
import { ConsumerNode } from "../../shared/components/ConsumerNode";
import { SourceNode } from "../../shared/components/SourceNode";
import { NodeNode } from "../../shared/components/NodeNode";

import { Modal } from "../../shared/ui/Modal";
import { FakeInput, Input } from "../../shared/ui/Input";
import { Button } from "../../shared/ui/Button";

const ContentScreen = () => {
    const [selectedEdge, setSelectedEdge] = React.useState<string | null>(null);
    const [edgeModal, setEdgeModal] = React.useState(false);
    const [selectedNode, setSelectedNode] = React.useState<
        ConsumerData | SourceData | NodeData | Node | null
    >(null);
    const [sourceNodeModal, setSourceNodeModal] = React.useState(false);
    const [consumerNodeModal, setConsumerNodeModal] = React.useState(false);
    const [nodeNodeModal, setNodeNodeModal] = React.useState(false);

    const [freeNodeIds, setFreeNodeIds] = React.useState<number[]>([]);
    const [maxNodeId, setMaxNodeId] = React.useState(0);

    const reactFlowWrapper = useRef(null);
    const { screenToFlowPosition } = useReactFlow();
    const { type } = useDnD() || {};
    const {
        edges,
        setEdges,
        onEdgesChange,
        nodes,
        setNodes,
        onNodesChange,
        updateEdgeById,
        updateNodeById,
    } = useDiagram() || {};

    const nodeTypes = React.useMemo(
        () => ({
            consumer: ConsumerNode,
            source: SourceNode,
            node: NodeNode,
        }),
        []
    );

    const edgeTypes = React.useMemo(
        () => ({
            pipe: PipeEdge,
        }),
        []
    );

    const defaultEdgeOptions = React.useMemo(
        () => ({
            type: "pipe",
            markerEnd: {
                type: MarkerType.ArrowClosed,
                color: "#007cee",
            },
            data: {
                d: 21,
                length: 100,
                q: 5,
                n: 0.1,
                v: 2.8,
                wayQ: 0,
            },
            style: { stroke: "#007cee", strokeWidth: 1.5 },
        }),
        []
    );

    const onConnect: OnConnect = useCallback(
        (params) => {
            const { source, target } = params;

            const sourceNode = nodes?.find((node) => node.id === source);
            const targetNode = nodes?.find((node) => node.id === target);

            if (!sourceNode || !targetNode) return;

            // TODO запретить связь к одному потребителю от двух узлов
            // TODO запретить связь к двум узлам от одного потребителя

            // Запрет связи от источника к потребителю напрямую
            if (
                sourceNode.type === "source" &&
                targetNode.type === "consumer"
            ) {
                return;
            }

            // Запрет двусторонней связи от узла к узлу
            if (sourceNode.type === "node" && targetNode.type === "node") {
                if (!edges) return;

                const updatedEdges = edges?.filter(
                    (edge) =>
                        !(edge.source === target && edge.target === source)
                );

                setEdges && setEdges(() => addEdge(params, updatedEdges));
                return;
            }

            setEdges && setEdges((eds) => addEdge(params, eds));
        },
        [edges, nodes, setEdges]
    );

    const onConnectStart = React.useCallback((
        event: MouseEvent | TouchEvent,
        { nodeId, handleType }: OnConnectStartParams
    ) => {
        setNodes &&
            setNodes((nds) =>
                nds.map((node) => {
                    let isValidTarget = false;

                    if (handleType === "source" && nodeId !== node.id) {
                        // Если тянем от узла типа "node"
                        const sourceNode = nds.find((n) => n.id === nodeId);

                        if (sourceNode?.type === "node") {
                            isValidTarget =
                                node.type === "node" ||
                                node.type === "consumer";
                        }

                        // Если тянем от узла типа "source"
                        if (sourceNode?.type === "source") {
                            isValidTarget = node.type === "node";
                        }
                    }

                    return {
                        ...node,
                        data: {
                            ...node.data,
                            isValidTarget,
                            connectStarted: true,
                        },
                    };
                })
            );
    }, [setNodes]);

    const onConnectEnd = React.useCallback(() => {
        setNodes &&
            setNodes((nds) =>
                nds.map((node) => ({
                    ...node,
                    data: {
                        ...node.data,
                        isValidTarget: false,
                        connectStarted: false,
                    },
                }))
            );
    }, [setNodes]);

    const initializeNodeIds = (
        importedNodes: (ConsumerData | SourceData | NodeData)[]
    ) => {
        const nodeNodes = importedNodes.filter(
            (item) => item.type === "node"
        ) as NodeData[];

        const importedIds = nodeNodes.map((node) => {
            return node.data.number;
        });

        const maxId = Math.max(...importedIds, 0);

        const freeIds = [];
        for (let i = 1; i <= maxId; i++) {
            if (!importedIds.includes(i)) {
                freeIds.push(i);
            }
        }

        setMaxNodeId(maxId);
        setFreeNodeIds(freeIds);
    };

    const getNextNodeId = () => {
        if (freeNodeIds.length > 0) {
            const nextId = freeNodeIds[0];
            setFreeNodeIds(freeNodeIds.slice(1));
            return nextId;
        }

        setMaxNodeId((prev) => prev + 1);

        return maxNodeId + 1;
    };

    const releaseNodeId = (id: number) => {
        setFreeNodeIds((prev) => {
            if (!prev.includes(id)) {
                return [...prev, id].sort((a, b) => a - b);
            }

            return prev;
        });
    };

    const generateUniqueId = (existingIds: Set<string>) => {
        let newId;

        do {
            newId = `${Math.floor(Math.random() * 100000)}`;
        } while (existingIds.has(newId));

        return newId;
    };

    const onDragOver = (event: any) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = "move";
    };

    const onDrop = (event: any) => {
        event.preventDefault();

        if (!type) {
            return;
        }

        const position = screenToFlowPosition({
            x: event.clientX,
            y: event.clientY,
        });

        const existingIds = new Set(nodes?.map((node) => node.id));
        const newId = generateUniqueId(existingIds);

        const newNode: ConsumerData | SourceData | NodeData = {
            id: newId,
            type,
            position,
            data: {
                id: newId,
                q: 0,
                z: 0,
            },
        };

        if (type === "consumer") {
            newNode.data = {
                ...newNode.data,
                q: 1,
            };
        } else if (type === "source") {
            newNode.data = {
                ...newNode.data,
                q: 1,
            };
        } else if (type === "node") {
            const nodeId = getNextNodeId();

            newNode.data = {
                ...newNode.data,
                q: 1,
                z: 0,
                number: nodeId,
                linkedPlaces: [],
                nodeQ: 0,
                wayQ: 0,
            };
        }

        setNodes && setNodes((nds) => nds.concat(newNode));
    };

    const onNodesDelete = (
        element: (ConsumerData | SourceData | NodeData)[]
    ) => {
        const deletedId = element[0].data.id;

        if (!deletedId) return;

        setNodes &&
            setNodes((prev) => {
                const nodeToRemove = prev.find((node) => node.id === deletedId);
                if (nodeToRemove && nodeToRemove.type === "node") {
                    releaseNodeId(parseInt(deletedId, 10));
                }
                return prev.filter((node) => node.id !== deletedId);
            });
    };

    const onPipeChange = (fieldName: string, value: string) => {
        const currentEdge = edges?.find((item) => item.id === selectedEdge);

        if (!currentEdge || !selectedEdge) return;

        updateEdgeById &&
            updateEdgeById(selectedEdge, {
                ...currentEdge?.data,
                [fieldName]: Number(value),
            });
    };

    const onNodeChange = (fieldName: string, value: string) => {
        const currentNode = nodes?.find((item) => item.id === selectedNode?.id);

        if (!currentNode || !selectedNode?.id) return;

        updateNodeById &&
            updateNodeById(selectedNode?.id, {
                ...currentNode?.data,
                [fieldName]: Number(value),
            });
    };

    const onEdgeDoubleClick = (_: React.MouseEvent, edge: PipeEdgeType) => {
        setSelectedEdge(edge.id);

        setEdgeModal(true);
    };

    const onNodeDoubleClick = (_: React.MouseEvent, node: Node) => {
        setSelectedNode(node);

        if (node.type === "source") {
            setSourceNodeModal(true);
        }

        if (node.type === "node") {
            setNodeNodeModal(true);
        }

        if (node.type === "consumer") {
            setConsumerNodeModal(true);
        }
    };

    React.useEffect(() => {
        if (nodes) {
            initializeNodeIds(nodes);
        }
    }, [nodes]);

    return (
        <>
            <div className="content" ref={reactFlowWrapper}>
                <ReactFlow
                    nodes={nodes || []}
                    edges={edges || []}
                    onNodesChange={onNodesChange}
                    onEdgesChange={onEdgesChange}
                    onConnect={onConnect}
                    edgeTypes={edgeTypes}
                    nodeTypes={nodeTypes}
                    defaultEdgeOptions={defaultEdgeOptions}
                    onDragOver={onDragOver}
                    onDrop={onDrop}
                    onEdgeDoubleClick={onEdgeDoubleClick}
                    onNodeDoubleClick={onNodeDoubleClick}
                    zoomOnDoubleClick={false}
                    onConnectStart={onConnectStart}
                    onConnectEnd={onConnectEnd}
                    onNodesDelete={onNodesDelete}
                >
                    <Controls />
                    <MiniMap ariaLabel="Mini map" />
                    <Background gap={10} size={1} />
                </ReactFlow>
            </div>

            {selectedEdge && (
                <Modal
                    title="Настройка трубы"
                    value={edgeModal}
                    setValue={setEdgeModal}
                    size="small"
                >
                    <Input
                        title="Диаметр (мм)"
                        value={`${
                            edges?.find((item) => item.id === selectedEdge)
                                ?.data.d
                        }`}
                        onInputChange={(value) => onPipeChange("d", value)}
                        type="number"
                    />

                    <Input
                        title="Длина (м)"
                        value={`${
                            edges?.find((item) => item.id === selectedEdge)
                                ?.data.length
                        }`}
                        onInputChange={(value) => onPipeChange("length", value)}
                        type="number"
                    />

                    <Input
                        title="Шероховатость (мм)"
                        value={`${
                            edges?.find((item) => item.id === selectedEdge)
                                ?.data.n
                        }`}
                        onInputChange={(value) => onPipeChange("n", value)}
                        type="number"
                    />

                    <Input
                        title="Потребление (л/с)"
                        value={`${
                            edges?.find((item) => item.id === selectedEdge)
                                ?.data.q
                        }`}
                        onInputChange={(value) => onPipeChange("q", value)}
                        type="number"
                    />

                    <FakeInput
                        title="Средняя скорость потока (м/с)"
                        value={`${
                            edges?.find((item) => item.id === selectedEdge)
                                ?.data.v
                        }`}
                        disabled
                    />

                    <FakeInput
                        title="Путевой расход (Q пут.)"
                        value={`${edges
                            ?.find((item) => item.id === selectedEdge)
                            ?.data.wayQ.toFixed(4)}`}
                        disabled
                    />

                    <Button full onClick={() => setEdgeModal(false)}>
                        Сохранить
                    </Button>
                </Modal>
            )}

            {selectedNode?.type === "source" && (
                <Modal
                    title="Настройка источника"
                    value={sourceNodeModal}
                    setValue={setSourceNodeModal}
                    size="small"
                >
                    <FakeInput title="ID" value={"1"} disabled />
                    <Input
                        title="Потребление (л)"
                        value={`${
                            nodes?.find((item) => item.id === selectedNode.id)
                                ?.data.q
                        }`}
                        onInputChange={(value) => onNodeChange("q", value)}
                        type="number"
                    />

                    <Button full onClick={() => setSourceNodeModal(false)}>
                        Сохранить
                    </Button>
                </Modal>
            )}

            {selectedNode?.type === "node" && (
                <Modal
                    title="Настройка узла"
                    value={nodeNodeModal}
                    setValue={setNodeNodeModal}
                    size="small"
                >
                    <FakeInput title="ID" value={"1"} disabled />
                    <Input
                        title="Потребление (л)"
                        value={`${
                            nodes?.find((item) => item.id === selectedNode.id)
                                ?.data.q
                        }`}
                        onInputChange={(value) => onNodeChange("q", value)}
                        type="number"
                    />
                    <Input
                        title="Геодезическая отметка (м)"
                        value={`${
                            nodes?.find((item) => item.id === selectedNode.id)
                                ?.data.z
                        }`}
                        onInputChange={(value) => onNodeChange("z", value)}
                        type="number"
                    />

                    <FakeInput
                        title="Узловой расход (Q узл.)"
                        value={`${
                            nodes?.find((item) => item.id === selectedNode.id)
                                ?.data.nodeQ
                        }`}
                        disabled
                    />

                    <Button full onClick={() => setNodeNodeModal(false)}>
                        Сохранить
                    </Button>
                </Modal>
            )}

            {selectedNode?.type === "consumer" && (
                <Modal
                    title="Настройка потребителя"
                    value={consumerNodeModal}
                    setValue={setConsumerNodeModal}
                    size="small"
                >
                    <FakeInput title="ID" value={"1"} disabled />
                    <Input
                        title="Потребление (л)"
                        value={`${
                            nodes?.find((item) => item.id === selectedNode.id)
                                ?.data.q
                        }`}
                        onInputChange={(value) => onNodeChange("q", value)}
                        type="number"
                    />

                    <Button full onClick={() => setConsumerNodeModal(false)}>
                        Сохранить
                    </Button>
                </Modal>
            )}
        </>
    );
};

export default ContentScreen;
