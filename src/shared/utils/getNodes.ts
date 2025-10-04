import type { ConsumerData, NodeData, SourceData } from "../types/nodes";
import { PipeEdgeType } from "../types/pipes";

export const getNodes = (
    nodes?: (ConsumerData | SourceData | NodeData)[] | null
) => {
    if (!nodes || !nodes.length) return;

    return nodes.filter((item) => item.type === "node");
};

export const getNodeToNodePipes = (
    nodes: (NodeData | ConsumerData | SourceData)[],
    pipes: PipeEdgeType[]
) => {
    const nodeIds = new Set(
        nodes.filter((node) => node.type === "node").map((node) => node.id)
    );

    const nodeToNodePipes = pipes.filter((pipe) => {
        return nodeIds.has(pipe.source) && nodeIds.has(pipe.target);
    });

    return nodeToNodePipes;
};

// Учесть одностороннюю застройку и незастроенный участок
export const getPipesLength = (
    nodes?: (ConsumerData | SourceData | NodeData)[] | null,
    pipes?: PipeEdgeType[] | null
) => {
    if (!nodes?.length || !pipes?.length) return 0;

    const nodeIds = new Set(
        nodes.filter((node) => node.type === "node").map((node) => node.id)
    );

    const totalLength = pipes.reduce((sum, pipe) => {
        if (nodeIds.has(pipe.source) && nodeIds.has(pipe.target)) {
            return sum + pipe.data.length;
        }

        return sum;
    }, 0);

    return totalLength;
};

// Поиск колец
type Graph = {
    [key: string]: string[];
};

const buildGraph = (
    nodes: (ConsumerData | SourceData | NodeData)[],
    pipes: PipeEdgeType[]
) => {
    const graph: Graph = {};

    nodes.forEach((node) => {
        graph[node.id] = [];
    });

    pipes.forEach((pipe) => {
        graph[pipe.source].push(pipe.target);
        graph[pipe.target].push(pipe.source);
    });

    return graph;
};

const findCycles = (graph: Graph) => {
    const cycles: string[][] = [];
    const visited = new Set<string>();
    const stack: string[] = [];

    const dfs = (node: string, parent: string) => {
        visited.add(node);
        stack.push(node);

        graph[node].forEach((neighbor) => {
            if (!visited.has(neighbor)) {
                dfs(neighbor, node);
            } else if (neighbor !== parent && stack.includes(neighbor)) {
                const cycleIndex = stack.indexOf(neighbor);
                cycles.push(stack.slice(cycleIndex));
            }
        });

        stack.pop();
    };

    Object.keys(graph).forEach((node) => {
        if (!visited.has(node)) {
            dfs(node, "");
        }
    });

    return cycles;
};

export const countRings = (
    nodes?: (ConsumerData | SourceData | NodeData)[] | null,
    pipes?: PipeEdgeType[] | null
) => {
    if (!nodes || !pipes) return 0;

    const graph = buildGraph(nodes, pipes);
    const cycles = findCycles(graph);
    return cycles.length;
};
// ----Поиск колец

// Получение источника
export const getConnectedSourceFlow = (
    nodes?: (ConsumerData | SourceData | NodeData)[] | null,
    pipes?: PipeEdgeType[] | null
) => {
    if (!nodes || !pipes) return 0;

    const connectedSource = nodes.find((node) => {
        if (node.type !== "source") return false;

        const isConnected = pipes.some(
            (pipe) => pipe.source === node.id || pipe.target === node.id
        );

        return isConnected;
    });

    return connectedSource?.data.q || 0;
};

// Вычисление путевых расходов с записью в массив
export const calculateRouteFlow = (
    nodes?: (ConsumerData | SourceData | NodeData)[] | null,
    pipes?: PipeEdgeType[] | null
) => {
    if (!nodes || !nodes.length || !pipes || !pipes.length) return [];

    const nodeIds = new Set(
        nodes.filter((node) => node.type === "node").map((node) => node.id)
    );

    const totalLength = getPipesLength(nodes, pipes);
    const sourceFlow = getConnectedSourceFlow(nodes, pipes);

    return pipes.map((pipe) => {
        if (nodeIds.has(pipe.source) && nodeIds.has(pipe.target)) {
            const routeFlow = sourceFlow * (pipe.data.length / totalLength);

            return {
                ...pipe,
                data: {
                    ...pipe.data,
                    wayQ: routeFlow,
                },
            } as PipeEdgeType;
        }

        return { ...pipe };
    });
};

// Вычисление узловых расходов с записью в массив
export const calculateNodeFlow = (
    nodes?: (ConsumerData | SourceData | NodeData)[] | null,
    pipes?: PipeEdgeType[] | null
) => {
    if (!nodes || !nodes.length || !pipes || !pipes.length) return [];

    const nodeIds = new Set(
        nodes.filter((node) => node.type === "node").map((node) => node.id)
    );

    const findNodeToNodePipes = (nodeId: string): PipeEdgeType[] => {
        return pipes.filter(
            (pipe) =>
                nodeIds.has(pipe.source) &&
                nodeIds.has(pipe.target) &&
                (pipe.source === nodeId || pipe.target === nodeId)
        );
    };

    return nodes.map((node) => {
        if (node.type === "node") {
            const connectedPipes = findNodeToNodePipes(node.id);

            const nodeFlow = connectedPipes.reduce(
                (sum, pipe) => sum + (pipe.data.wayQ || 0),
                0
            );

            return {
                ...node,
                data: {
                    ...node.data,
                    nodeQ: nodeFlow / 2,
                    linkedPlaces: connectedPipes
                }
            };
        }

        return node;
    });
};