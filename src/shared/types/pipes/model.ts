import { EdgeProps } from "@xyflow/react";

export type PipeEdgeType = EdgeProps & {
    data: PipeEdgeDataType;
};

export type PipeEdgeDataType = {
    d: number;
    length: number;
    q: number;
    n: number;
    v: number;
    wayQ: number;
};

export type PipeTemplateType = {
    name: string;
    d: number;
    n: number;
};
