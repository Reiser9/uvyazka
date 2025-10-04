import type { Node } from "@xyflow/react";
import type { PipeEdgeType } from "../pipes";

export type ConsumerData = Node & {
    data: ConsumerDataProps;
};

export type ConsumerDataProps = {
    id?: string;
    q: number;
    isValidTarget?: boolean;
    connectStarted?: boolean;
};

export type SourceData = Node & {
    data: SourceDataProps;
};

export type SourceDataProps = {
    id?: string;
    q: number;
    isValidTarget?: boolean;
    connectStarted?: boolean;
};

export type NodeData = Node & {
    data: NodeDataProps;
};

export type NodeDataProps = {
    id?: string;
    q: number;
    z: number;
    isValidTarget?: boolean;
    connectStarted?: boolean;
    number: number,
    linkedPlaces: PipeEdgeType[],
    nodeQ: number,
};