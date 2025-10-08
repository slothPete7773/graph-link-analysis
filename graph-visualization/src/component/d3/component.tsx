// SolarSystemGraphD3.tsx
import type { NodeData, LinkData, GraphData } from "../../data/star";
import { rawData } from "../../data/star";
import React, { useEffect, useMemo, useRef } from "react";
import * as d3 from "d3";

type SimNode = NodeData & d3.SimulationNodeDatum;
type SimLink = d3.SimulationLinkDatum<SimNode> & LinkData;

const SolarSystemGraphD3: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const markerIdRef = useRef(`arrow-${Math.random().toString(36).slice(2, 9)}`);

  // Build graph data once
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

  useEffect(() => {
    if (!containerRef.current) return;

    // sizing
    const width = containerRef.current.clientWidth || 900;
    const height = containerRef.current.clientHeight || 600;

    // clear if re-mounting
    d3.select(svgRef.current).selectAll("*").remove();

    // svg root
    const svg = d3
      .select(svgRef.current)
      .attr("width", width)
      .attr("height", height)
      .attr("viewBox", `0 0 ${width} ${height}`)
      .attr(
        "style",
        "background:#f8fafc;display:block;width:100%;height:100%;"
      );

    // defs: arrow marker
    const markerId = markerIdRef.current;
    const defs = svg.append("defs");
    defs
      .append("marker")
      .attr("id", markerId)
      .attr("viewBox", "0 0 10 10")
      .attr("refX", 12)
      .attr("refY", 5)
      .attr("markerWidth", 6)
      .attr("markerHeight", 6)
      .attr("orient", "auto-start-reverse")
      .append("path")
      .attr("d", "M 0 0 L 10 5 L 0 10 z")
      .attr("fill", "#9ca3af");

    // zoom/pan container
    const g = svg.append("g");

    // Color mapping by label
    const labelColors: Record<string, string> = {
      star: "#fbbf24",
      planet: "#60a5fa",
      moon: "#34d399",
    };
    const colorOf = (labels: string[]) =>
      labelColors[labels[0]] || "#9ca3af";

    // build sim data copies (so D3 can mutate x/y/vx/vy)
    const nodes: SimNode[] = data.nodes.map((d) => ({ ...d }));
    const links: SimLink[] = data.links.map((d) => ({ ...d }));

    // force sim
    const sim = d3
      .forceSimulation<SimNode>(nodes)
      .force(
        "link",
        d3
          .forceLink<SimNode, SimLink>(links)
          .id((d) => d.Id)
          .distance(100)
          .strength(0.4)
      )
      .force("charge", d3.forceManyBody().strength(-220))
      .force("center", d3.forceCenter(width / 2, height / 2))
      .force("collide", d3.forceCollide<SimNode>().radius(15))
      .alpha(1)
      .alphaDecay(0.02);

    // draw links
    const link = g
      .append("g")
      .attr("stroke", "#9ca3af")
      .attr("stroke-opacity", 0.6)
      .selectAll("line")
      .data(links)
      .join("line")
      .attr("stroke-width", 1)
      .attr("marker-end", `url(#${markerId})`);

    // draw nodes
    const node = g
      .append("g")
      .selectAll("circle")
      .data(nodes)
      .join("circle")
      .attr("r", 10)
      .attr("fill", (d) => colorOf(d.Labels))
      .attr("stroke", "#111827")
      .attr("stroke-width", 0.6);

    (node as d3.Selection<SVGCircleElement, SimNode, any, any>).call(
      d3
        .drag<SVGCircleElement, SimNode>()
        .on("start", (event, d) => {
          if (!event.active) sim.alphaTarget(0.3).restart();
          d.fx = d.x;
          d.fy = d.y;
        })
        .on("drag", (event, d) => {
          d.fx = event.x;
          d.fy = event.y;
        })
        .on("end", (event, d) => {
          if (!event.active) sim.alphaTarget(0);
          d.fx = null;
          d.fy = null;
        })
    );

    node
      .append("title")
      .text((d) => `ID: ${d.Id}\nLabels: ${d.Labels.join(", ")}`);

    // node labels
    const labels = g
      .append("g")
      .selectAll("text")
      .data(nodes)
      .join("text")
      .text((d) => d.Labels[0] || d.Id)
      .attr("font-size", 12)
      .attr(
        "font-family",
        "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
      )
      .attr("text-anchor", "middle")
      .attr("fill", "#0f172a");

    // edge labels
    const edgeLabels = g
      .append("g")
      .selectAll("text")
      .data(links)
      .join("text")
      .text((d) => d.Type)
      .attr("font-size", 10)
      .attr(
        "font-family",
        "system-ui, -apple-system, Segoe UI, Roboto, sans-serif"
      )
      .attr("text-anchor", "middle")
      .attr("fill", "#64748b");

    // ticks
    sim.on("tick", () => {
      link
        .attr("x1", (d) => (d.source as SimNode).x || 0)
        .attr("y1", (d) => (d.source as SimNode).y || 0)
        .attr("x2", (d) => (d.target as SimNode).x || 0)
        .attr("y2", (d) => (d.target as SimNode).y || 0);

      node.attr("cx", (d) => d.x || 0).attr("cy", (d) => d.y || 0);

      labels
        .attr("x", (d) => d.x || 0)
        .attr("y", (d) => (d.y || 0) + 20);

      edgeLabels
        .attr("x", (d) => ((d.source as SimNode).x! + (d.target as SimNode).x!) / 2)
        .attr("y", (d) => ((d.source as SimNode).y! + (d.target as SimNode).y!) / 2);
    });

    // zoom/pan
    (svg as d3.Selection<SVGSVGElement, unknown, any, any>).call(
      d3
        .zoom<SVGSVGElement, unknown>()
        .scaleExtent([0.2, 5])
        .on("zoom", (event) => {
          g.attr("transform", event.transform);
        })
    );

    // cleanup
    return () => {
      sim.stop();
      d3.select(svgRef.current).selectAll("*").remove();
    };
  }, [data]);

  return (
    <div ref={containerRef} style={{ width: "100%", height: "100vh" }}>
      <svg ref={svgRef} />
    </div>
  );
};

export default SolarSystemGraphD3;
