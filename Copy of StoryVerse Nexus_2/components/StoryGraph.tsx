
import React, { useRef, useEffect } from 'react';
import type { Thesis, GraphNode, GraphLink } from '../types';

declare const d3: any;

interface ThesisGraphProps {
    thesis: Thesis;
    activeNodeId: string | null;
    onNodeClick: (nodeId: string) => void;
}

const ThesisGraph: React.FC<ThesisGraphProps> = ({ thesis, activeNodeId, onNodeClick }) => {
    const svgRef = useRef<SVGSVGElement>(null);
    const simulationRef = useRef<any>(null);

    useEffect(() => {
        if (!svgRef.current) return;

        const nodes: GraphNode[] = Object.values(thesis.claims).map(claim => ({
            id: claim.id,
            content: claim.content,
            author: claim.author,
            authorColor: claim.authorColor,
            status: claim.status,
        }));

        const links: GraphLink[] = Object.values(thesis.claims).flatMap(claim =>
            claim.relationships.map(rel => ({
                source: claim.id,
                target: rel.targetId,
                type: rel.type
            }))
        ).filter(link => thesis.claims[link.source] && thesis.claims[link.target]);


        const svg = d3.select(svgRef.current);
        const parentElement = svgRef.current.parentElement;
        if (!parentElement) return;

        const width = parentElement.clientWidth;
        const height = parentElement.clientHeight;
        svg.attr('width', width).attr('height', height);

        const g = svg.selectAll('g').data([null]);
        const gEnter = g.enter().append('g');
        gEnter.append('g').attr('class', 'links');
        gEnter.append('g').attr('class', 'nodes');

        const mainGroup = svg.select('g');

        const link = mainGroup.select('.links').selectAll('.link')
            .data(links, (d: any) => `${d.source.id || d.source}-${d.target.id || d.target}`);
            
        link.enter()
            .append('line')
            .attr('class', 'link')
            .merge(link)
            .attr('stroke', (d: any) => d.type === 'refutes' ? 'rgba(255, 69, 0, 0.7)' : 'rgba(0, 255, 255, 0.3)')
            .attr('stroke-width', 1.5)
            .attr('stroke-dasharray', (d: any) => d.type === 'refutes' ? '5 5' : 'none');

        link.exit().remove();

        const node = mainGroup.select('.nodes').selectAll('.node')
            .data(nodes, (d: any) => d.id);
            
        const nodeEnter = node.enter()
            .append('g')
            .attr('class', 'node')
            .on('click', (event: any, d: any) => onNodeClick(d.id))
            .call(d3.drag()
                .on("start", dragstarted)
                .on("drag", dragged)
                .on("end", dragended));

        nodeEnter.append('circle');
        
        node.exit().remove();

        const nodeUpdate = node.merge(nodeEnter);
        
        nodeUpdate.select('circle')
            .transition().duration(300)
            .attr('r', (d: any) => d.id === activeNodeId ? 12 : 8)
            .style('fill', (d: any) => d.authorColor || '#1a1a4a')
            .style('stroke', (d: any) => {
                 if (d.status === 'contested') return '#FF4500';
                 if (d.id === activeNodeId) return 'white';
                 return d.authorColor;
            })
            .style('stroke-width', (d: any) => d.id === activeNodeId || d.status === 'contested' ? 3 : 2);
            

        if (!simulationRef.current) {
            simulationRef.current = d3.forceSimulation()
                .force('link', d3.forceLink().id((d: any) => d.id).distance(80).strength(0.5))
                .force('charge', d3.forceManyBody().strength(-150))
                .force('center', d3.forceCenter(width / 2, height / 2))
                .force('collide', d3.forceCollide().radius(25));
        }

        const simulation = simulationRef.current;
        simulation.nodes(nodes);
        simulation.force('link').links(links);
        simulation.alpha(0.3).restart();

        simulation.on('tick', () => {
            mainGroup.selectAll('.link')
                .attr('x1', (d: any) => d.source.x)
                .attr('y1', (d: any) => d.source.y)
                .attr('x2', (d: any) => d.target.x)
                .attr('y2', (d: any) => d.target.y);

            mainGroup.selectAll('.node')
                .attr('transform', (d: any) => `translate(${d.x},${d.y})`);
        });

        function dragstarted(event: any, d: any) {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
        }

        function dragged(event: any, d: any) {
            d.fx = event.x;
            d.fy = event.y;
        }

        function dragended(event: any, d: any) {
            if (!event.active) simulation.alphaTarget(0);
            d.fx = null;
            d.fy = null;
        }

    }, [thesis, activeNodeId, onNodeClick]);


    return (
        <svg ref={svgRef} className="w-full h-full absolute top-0 left-0"></svg>
    );
};

export default ThesisGraph;
