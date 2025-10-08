import { rawData } from "../../data/star";

// SolarSystemVisGraph.tsx
import React, { useEffect, useMemo, useRef } from "react";
import "vis-network/styles/vis-network.css";
// ✅ Correct runtime imports
import { Network } from "vis-network";
import { DataSet } from "vis-data";

// ✅ Types only (erased at runtime, so they won't break ESM)
import type { Node, Edge, Options } from "vis-network";
// import { Network, type Options, type Node, type Edge } from "vis-network";
// import { DataSet } from "vis-data";

const SolarSystemVisGraph: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const networkRef = useRef<Network | null>(null);

  // Prepare vis-network friendly data
  const { visNodes, visEdges, options } = useMemo(() => {
    const nodesForVis: Node[] = rawData.Nodes.map((n) => {
      // Use primary label as group
      const group = n.Labels[0] || "default";

      return {
        id: n.Id,
        label: `Node ${n.Id}`,
        group,
        shape: "dot",
        title: `ID: ${n.Id}\nLabels: ${n.Labels.join(", ")}`,
      } as Node;
    });

    console.log(nodesForVis[9]);

    const edgesForVis: Edge[] = rawData.Edges.map((e) => {
      return {
        from: e.StartId,
        to: e.EndId,
        arrows: { to: { enabled: true, scaleFactor: 0.6 } },
        title: `${e.Type}: ${e.StartId} → ${e.EndId}`,
        color: { opacity: 0.6 },
        smooth: false,
      };
    });

    const opts: Options = {
      autoResize: true,
      physics: {
        enabled: true,
        stabilization: { iterations: 200, fit: true },
        solver: "forceAtlas2Based",
        forceAtlas2Based: {
          gravitationalConstant: -35,
          centralGravity: 0.005,
          springLength: 120,
          springConstant: 0.08,
        },
      },
      layout: { improvedLayout: true },
      interaction: {
        hover: true,
        tooltipDelay: 100,
        navigationButtons: true,
        keyboard: true,
        zoomView: true,
        dragView: true,
      },
      nodes: {
        font: { size: 12 },
      },
      edges: {
        width: 1,
        selectionWidth: 2,
        arrows: { to: { enabled: true, scaleFactor: 0.6 } },
      },
    };

    return { visNodes: nodesForVis, visEdges: edgesForVis, options: opts };
  }, []);

  useEffect(() => {
    if (!containerRef.current) return;

    // Create datasets
    const nodeDS = new DataSet<Node>(visNodes);
    const edgeDS = new DataSet<Edge>(visEdges);

    // Init or update network
    if (!networkRef.current) {
      networkRef.current = new Network(
        containerRef.current,
        { nodes: nodeDS, edges: edgeDS },
        options
      );
      // optional: fit once stabilized
      networkRef.current.once("stabilizationIterationsDone", () => {
        networkRef.current?.fit({
          animation: { duration: 500, easingFunction: "easeInOutQuad" },
        });
      });
    } else {
      networkRef.current.setData({ nodes: nodeDS, edges: edgeDS });
      networkRef.current.setOptions(options);
    }

    // Cleanup
    return () => {
      networkRef.current?.destroy();
      networkRef.current = null;
    };
  }, [visNodes, visEdges, options]);

  return (
    <div style={{ width: "100%", height: "100vh" }}>
      <div
        ref={containerRef}
        style={{
          width: "100%",
          height: "100%",
          border: "1px solid #e5e7eb",
          borderRadius: 8,
        }}
      />
    </div>
  );
};

export default SolarSystemVisGraph;
