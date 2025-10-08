import graphDataJson from "./graph-data.json";
import sampleJson from "./sample.json";

export interface NodeData {
  Id: number;
  Labels: string[];
  Props: Record<string, any>;
}
export interface LinkData {
  source: number | NodeData;
  target: number | NodeData;
  Id: number;
  StartId: number;
  EndId: number;
  Type: string;
  Props: Record<string, any>;
}
export interface GraphData {
  nodes: NodeData[];
  links: LinkData[];
}
export const rawData: {
  Nodes: NodeData[];
  Edges: {
    Id: number;
    StartId: number;
    EndId: number;
    Type: string;
    Props: Record<string, any>;
  }[];
} = sampleJson;
