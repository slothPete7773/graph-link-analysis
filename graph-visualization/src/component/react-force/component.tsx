import React, { useMemo, useRef } from "react";
import type { NodeData, LinkData, GraphData } from "../../data/star";
import { rawData } from "../../data/star";
import ForceGraph2D, { type ForceGraphMethods } from "react-force-graph-2d";

const SolarSystemGraph: React.FC = () => {
  const fgRef = useRef<ForceGraphMethods | null>(null);

  const data: GraphData = useMemo(() => {
    const links: LinkData[] = rawData.Edges.map((e) => ({
      source: e.StartId,
      target: e.EndId,
      Id: e.Id,
      StartId: e.StartId,
      EndId: e.EndId,
      Type: e.Type,
      Props: e.Props,
    }));
    const nodes: NodeData[] = rawData.Nodes.map((n) => ({
      ...n,
    }));
    return { nodes, links };
  }, []);

  return (
    <div style={{ width: "100%", height: "100vh" }}>
      <ForceGraph2D
        ref={fgRef as any}
        graphData={data}
        nodeId="Id"
        nodeAutoColorBy={(node: NodeData) => node.Labels[0] || "default"}
        nodeLabel={(node: NodeData) =>
          `ID: ${node.Id}\nLabels: ${node.Labels.join(", ")}`
        }
        linkDirectionalArrowLength={4}
        linkDirectionalArrowRelPos={1}
      />
    </div>
  );
};

export default SolarSystemGraph;
