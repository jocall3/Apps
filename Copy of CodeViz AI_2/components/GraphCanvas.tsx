
import React, { useEffect, useRef } from 'react';
import * as d3 from 'd3';
import { GraphNode, GraphLink } from '../types';

interface GraphCanvasProps {
    nodes: GraphNode[];
    links: GraphLink[];
    onNodeClick: (nodeId: string) => void;
    selectedNodeId: string | null;
}

const GraphCanvas: React.FC<GraphCanvasProps> = ({ nodes, links, onNodeClick, selectedNodeId }) => {
    const svgRef = useRef<SVGSVGElement | null>(null);

    useEffect(() => {
        if (!svgRef.current) return;
        
        const svg = d3.select(svgRef.current);
        const width = svg.node()?.getBoundingClientRect().width || 800;
        const height = svg.node()?.getBoundingClientRect().height || 600;

        svg.selectAll("*").remove(); // Clear previous render

        const simulation = d3.forceSimulation<GraphNode>(nodes)
            .force("link", d3.forceLink<GraphNode, GraphLink>(links).id(d => d.id).distance(150))
            .force("charge", d3.forceManyBody().strength(-400))
            .force("center", d3.forceCenter(width / 2, height / 2))
            .force("x", d3.forceX(width/2).strength(0.05))
            .force("y", d3.forceY(height/2).strength(0.05));

        const link = svg.append("g")
            .attr("stroke", "#475569") // slate-600
            .attr("stroke-opacity", 0.6)
            .selectAll("line")
            .data(links)
            .join("line")
            .attr("stroke-width", 1.5);

        const node = svg.append("g")
            .selectAll("g")
            .data(nodes)
            .join("g")
            .call(drag(simulation))
            .on("click", (event, d) => {
                onNodeClick(d.id);
                event.stopPropagation();
            });

        node.append("circle")
            .attr("r", 20)
            .attr("stroke", (d) => d.id === selectedNodeId ? '#0ea5e9' : '#334155') // sky-500 : slate-700
            .attr("stroke-width", 3)
            .attr("fill", (d) => d.id === selectedNodeId ? '#0c4a6e' : '#1e293b'); // sky-900 : slate-800

        node.append("text")
            .attr("dy", "0.3em")
            .attr("text-anchor", "middle")
            .text(d => d.name)
            .attr("fill", "#e2e8f0") // slate-200
            .style("font-size", "10px")
            .style("pointer-events", "none");
        
        simulation.on("tick", () => {
            link
                .attr("x1", d => (d.source as GraphNode).x ?? 0)
                .attr("y1", d => (d.source as GraphNode).y ?? 0)
                .attr("x2", d => (d.target as GraphNode).x ?? 0)
                .attr("y2", d => (d.target as GraphNode).y ?? 0);

            node.attr("transform", d => `translate(${d.x ?? 0},${d.y ?? 0})`);
        });

        const zoom = d3.zoom<SVGSVGElement, unknown>()
            .scaleExtent([0.1, 4])
            .on("zoom", (event) => {
                svg.selectAll('g').attr('transform', event.transform);
            });
        
        svg.call(zoom as any);

        function drag(simulation: d3.Simulation<GraphNode, undefined>) {
            function dragstarted(event: d3.D3DragEvent<any, any, any>, d: GraphNode) {
                if (!event.active) simulation.alphaTarget(0.3).restart();
                d.fx = d.x;
                d.fy = d.y;
            }
            function dragged(event: d3.D3DragEvent<any, any, any>, d: GraphNode) {
                d.fx = event.x;
                d.fy = event.y;
            }
            function dragended(event: d3.D3DragEvent<any, any, any>, d: GraphNode) {
                if (!event.active) simulation.alphaTarget(0);
                d.fx = null;
                d.fy = null;
            }
            return d3.drag<any, GraphNode>()
                .on("start", dragstarted)
                .on("drag", dragged)
                .on("end", dragended);
        }

    // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [nodes, links, onNodeClick, selectedNodeId]);

    return <svg ref={svgRef} className="w-full h-full cursor-grab"></svg>;
};

export default GraphCanvas;

