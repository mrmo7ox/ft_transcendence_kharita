"use client";
import { useState, useMemo, useCallback, useEffect } from "react";
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  Handle,
  Position,
  ReactFlowProvider,
  MarkerType,
  NodeProps,
  Node,
  Edge,
  useReactFlow,
} from "reactflow";
import "reactflow/dist/style.css";
import dagre from "dagre";
import Card from "@/components/Card";

interface CategoryItem { id: string; name: string; }
interface DiplomaItem { id: string; name: string; }
interface JobTitleItem { id: string; title: string; salary: number; }

interface PathFinderProps {
  categories_id: string;
  user_diploma_id: string;
  local_lang: string;
  categories?: CategoryItem[];
  diplomas?: DiplomaItem[];
  onCategoryChange?: (id: string) => void;
  onDiplomaChange?: (id: string) => void;
}

interface GraphData {
  baseNodes: Node[];
  baseEdges: Edge[];
  paths: string[][];
}

const NODE_W = 270;
const NODE_H = 90;
const START_W = 210;
const START_H = 56;

function ProgramNode({ data }: NodeProps) {
  return (
    <div
      style={{
        opacity: data.dimmed ? 0.18 : 1,
        transition: "all 0.2s ease",
        outline: data.highlighted ? `3px solid ${data.pathColor}` : "3px solid transparent",
        outlineOffset: 3,
        borderRadius: 14,
        boxShadow: data.highlighted ? `0 0 20px ${data.pathColor}55` : "none",
      }}
    >
      <Handle type="target" position={Position.Left} style={{ opacity: 0, pointerEvents: "none" }} />
      <Card
        uni_name={data.uni_name}
        uni_abrv={data.uni_abrv}
        prog_name={data.prog_name}
        color1={data.color1}
        color2={data.color2}
        years_of_study={data.years_of_study}
        job_titles={data.job_titles}
      />
      <Handle type="source" position={Position.Right} style={{ opacity: 0, pointerEvents: "none" }} />
    </div>
  );
}

function StartNode({ data }: NodeProps) {
  return (
    <div
      style={{
        transition: "all 0.2s ease",
        outline: data.highlighted ? `3px solid #6366f1` : "3px solid transparent",
        outlineOffset: 3,
        borderRadius: 18,
        boxShadow: data.highlighted ? "0 0 24px #6366f155" : "none",
      }}
    >
      <Handle type="source" position={Position.Right} style={{ opacity: 0, pointerEvents: "none" }} />
      <div className="bg-gradient-to-r from-cyan-200 via-sky-200 to-indigo-200 text-black border-2 border-black rounded-2xl shadow-[4px_4px_0px_#000] px-4 py-2.5 flex items-center gap-2.5 select-none">
        <div className="w-8 h-8 rounded-xl bg-black text-white flex items-center justify-center font-black text-xs shrink-0">
          BAC
        </div>
        <div className="flex flex-col">
          <span className="text-[9px] font-mono uppercase font-black tracking-widest text-indigo-900">Starting Point</span>
          <span className="font-extrabold text-xs text-black tracking-tight">Baccalauréat</span>
        </div>
      </div>
    </div>
  );
}

const nodeTypes = { programNode: ProgramNode, startNode: StartNode };

function applyDagreLayout(nodes: Node[], edges: Edge[]): Node[] {
  const g = new dagre.graphlib.Graph({ multigraph: false });
  g.setGraph({ rankdir: "LR", nodesep: 60, ranksep: 180, marginx: 80, marginy: 80 });
  g.setDefaultEdgeLabel(() => ({}));

  nodes.forEach((n) => g.setNode(n.id, { width: n.data._w || NODE_W, height: n.data._h || NODE_H }));

  const seenEdges = new Set<string>();
  edges.forEach((e) => {
    const key = `${e.source}-->${e.target}`;
    if (!seenEdges.has(key)) { seenEdges.add(key); g.setEdge(e.source, e.target); }
  });

  dagre.layout(g);

  return nodes.map((n) => {
    const pos = g.node(n.id);
    const w = n.data._w || NODE_W;
    const h = n.data._h || NODE_H;
    return { ...n, position: { x: pos.x - w / 2, y: pos.y - h / 2 } };
  });
}

function AutoCenter({ graphData }: { graphData: GraphData | null }) {
  const { fitView } = useReactFlow();

  useEffect(() => {
    if (graphData && graphData.baseNodes.length > 0) {
      const timer = setTimeout(() => {
        fitView({ padding: 0.2, duration: 400 });
      }, 50);
      return () => clearTimeout(timer);
    }
  }, [graphData, fitView]);

  return null;
}

const PATH_COLORS = ["#6366f1","#f59e0b","#10b981","#ef4444","#8b5cf6","#ec4899","#14b8a6","#f97316","#06b6d4","#84cc16"];

function PathGraph({
  graphData, loading, error, categories, diplomas, jobTitles,
  categories_id, user_diploma_id, selectedJobId,
  onCategoryChange, onDiplomaChange, onJobChange,
}: {
  graphData: GraphData | null;
  loading: boolean;
  error: string | null;
  categories?: CategoryItem[];
  diplomas?: DiplomaItem[];
  jobTitles?: JobTitleItem[];
  categories_id: string;
  user_diploma_id: string;
  selectedJobId: string;
  onCategoryChange?: (id: string) => void;
  onDiplomaChange?: (id: string) => void;
  onJobChange?: (id: string) => void;
}) {
  const [activePathIndices, setActivePathIndices] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (!graphData || !selectedJobId) {
      setActivePathIndices(new Set());
      return;
    }
    const matching = new Set<number>();
    graphData.paths.forEach((pathNodeIds, pi) => {
      const hasJob = pathNodeIds.some((nodeId) => {
        const node = graphData.baseNodes.find((n) => n.id === nodeId);
        return node?.data?.job_titles?.some((j: JobTitleItem) => j.id === selectedJobId);
      });
      if (hasJob) matching.add(pi);
    });
    setActivePathIndices(matching);
  }, [selectedJobId, graphData]);

  const { nodes, edges } = useMemo(() => {
    if (!graphData) return { nodes: [], edges: [] };
    const { baseNodes, baseEdges, paths } = graphData;

    if (activePathIndices.size === 0) {
      return {
        nodes: baseNodes.map((n) => ({ ...n, data: { ...n.data, highlighted: false, dimmed: false } })),
        edges: baseEdges.map((e) => ({ ...e, style: { stroke: "#94a3b8", strokeWidth: 1.5, opacity: 0.6 }, animated: false, markerEnd: { type: MarkerType.Arrow, color: "#94a3b8" } })),
      };
    }

    const activeNodeIds = new Set<string>(["start-root"]);
    const activeEdgeIds = new Set<string>();

    activePathIndices.forEach((pi) => {
      const path = paths[pi];
      if (!path) return;
      path.forEach((nodeId, i) => {
        activeNodeIds.add(nodeId);
        const prev = i === 0 ? "start-root" : path[i - 1];
        activeEdgeIds.add(`${prev}-->${nodeId}`);
      });
    });

    const pathColorsForNodes: Record<string, string> = {};
    activePathIndices.forEach((pi) => {
      const color = PATH_COLORS[pi % PATH_COLORS.length];
      const path = paths[pi];
      if (!path) return;
      path.forEach((nodeId) => {
        pathColorsForNodes[nodeId] = color;
      });
    });

    return {
      nodes: baseNodes.map((n) => ({
        ...n,
        data: {
          ...n.data,
          highlighted: activeNodeIds.has(n.id),
          dimmed: !activeNodeIds.has(n.id),
          pathColor: pathColorsForNodes[n.id] || "#6366f1",
        },
      })),
      edges: baseEdges.map((e) => {
        const isActive = activeEdgeIds.has(e.id);
        const pathIdx = Array.from(activePathIndices).find((pi) => {
          const path = paths[pi];
          if (!path) return false;
          return path.some((nodeId, i) => {
            const prev = i === 0 ? "start-root" : path[i - 1];
            return `${prev}-->${nodeId}` === e.id;
          });
        });
        const color = pathIdx !== undefined ? PATH_COLORS[pathIdx % PATH_COLORS.length] : "#6366f1";
        return {
          ...e,
          style: isActive
            ? { stroke: color, strokeWidth: 3, opacity: 1 }
            : { stroke: "#e2e8f0", strokeWidth: 1, opacity: 0.2 },
          animated: isActive,
          markerEnd: { type: MarkerType.ArrowClosed, color: isActive ? color : "#e2e8f0" },
        };
      }),
    };
  }, [graphData, activePathIndices]);

  const onNodeClick = useCallback((_: any, node: Node) => {
    if (!graphData) return;
    const { paths } = graphData;
    const matchingPaths = new Set<number>();
    paths.forEach((path, pi) => {
      if (node.id === "start-root" || path.includes(node.id)) matchingPaths.add(pi);
    });
    if (matchingPaths.size === 0) return;
    setActivePathIndices((prev) => {
      const same = prev.size === matchingPaths.size && [...matchingPaths].every((i) => prev.has(i));
      return same ? new Set() : matchingPaths;
    });
  }, [graphData]);

  const onEdgeClick = useCallback((_: any, edge: Edge) => {
    if (!graphData) return;
    const { paths } = graphData;
    const matchingPaths = new Set<number>();
    paths.forEach((path, pi) => {
      path.forEach((nodeId, i) => {
        const prev = i === 0 ? "start-root" : path[i - 1];
        if (`${prev}-->${nodeId}` === edge.id) matchingPaths.add(pi);
      });
    });
    if (matchingPaths.size === 0) return;
    setActivePathIndices((prev) => {
      const same = prev.size === matchingPaths.size && [...matchingPaths].every((i) => prev.has(i));
      return same ? new Set() : matchingPaths;
    });
  }, [graphData]);

  const onPaneClick = useCallback(() => setActivePathIndices(new Set()), []);

  return (
    <div className="w-full h-[75vh] min-h-[500px] bg-white border-2 border-black rounded-3xl shadow-[6px_6px_0px_#000] relative overflow-hidden flex flex-col select-none">
      {(diplomas?.length || categories?.length) ? (
        <div className="absolute top-3 left-3 z-20 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-[calc(100vw-2.5rem)] bg-white/90 backdrop-blur-md border-2 border-black p-2 rounded-2xl shadow-[3px_3px_0px_#000]">
          {diplomas && diplomas.length > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-mono uppercase font-black text-slate-700 shrink-0">Diploma:</span>
              <select value={user_diploma_id} onChange={(e) => onDiplomaChange?.(e.target.value)} className="border-2 border-black bg-amber-200 text-black font-bold text-xs px-2 py-1 rounded-xl outline-none cursor-pointer max-w-[140px] truncate">
                {diplomas.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
          )}
          {categories && categories.length > 0 && (
            <div className="flex items-center gap-1.5">
              <span className="text-[9px] font-mono uppercase font-black text-slate-700 shrink-0">Category:</span>
              <select value={categories_id} onChange={(e) => onCategoryChange?.(e.target.value)} className="border-2 border-black bg-[#9bf6ff] text-black font-bold text-xs px-2 py-1 rounded-xl outline-none cursor-pointer max-w-[140px] truncate">
                {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          )}
        </div>
      ) : null}

      {!loading && !error && graphData && jobTitles && jobTitles.length > 0 && (
        <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 bg-white/90 backdrop-blur-md border-2 border-black p-2 rounded-2xl shadow-[3px_3px_0px_#000]">
          <span className="text-[9px] font-mono uppercase font-black text-slate-700 shrink-0">Target Job:</span>
          <select value={selectedJobId} onChange={(e) => onJobChange?.(e.target.value)} className="border-2 border-black bg-emerald-200 text-black font-bold text-xs px-2 py-1 rounded-xl outline-none cursor-pointer max-w-[180px] truncate">
            <option value="">All Jobs ({jobTitles.length})</option>
            {jobTitles.map((j) => <option key={j.id} value={j.id}>{j.title}</option>)}
          </select>
        </div>
      )}

      {activePathIndices.size > 0 && (
        <div className="absolute bottom-16 left-3 z-20 bg-black/80 text-white text-xs font-mono px-3 py-1.5 rounded-xl">
          {activePathIndices.size} path{activePathIndices.size > 1 ? "s" : ""} highlighted
        </div>
      )}

      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/90 z-30">
          <div className="border-2 border-black bg-amber-300 px-5 py-3 rounded-2xl shadow-[4px_4px_0px_#000] animate-bounce flex items-center gap-2 font-extrabold text-sm">
            <span className="w-2 h-2 rounded-full bg-black animate-ping" />
            Calculating Pathways...
          </div>
        </div>
      )}
      {error && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/90 z-30 p-4">
          <div className="border-2 border-black bg-red-400 text-black font-bold px-5 py-3 rounded-2xl shadow-[4px_4px_0px_#000] text-sm text-center">
            {error}
          </div>
        </div>
      )}

      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        onNodeClick={onNodeClick}
        onEdgeClick={onEdgeClick}
        onPaneClick={onPaneClick}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.1}
        maxZoom={2}
        proOptions={{ hideAttribution: true }}
        defaultEdgeOptions={{
          type: "bezier",
          style: { stroke: "#94a3b8", strokeWidth: 1.5 },
          markerEnd: { type: MarkerType.Arrow, color: "#94a3b8" },
        }}
      >
        <AutoCenter graphData={graphData} />
        <Background variant={BackgroundVariant.Dots} gap={24} size={1} color="#e2e8f0" />
        <Controls position="bottom-right" />
      </ReactFlow>
    </div>
  );
}

export default function PathFinder({
  local_lang, categories_id, user_diploma_id,
  categories, diplomas, onCategoryChange, onDiplomaChange,
}: PathFinderProps) {
  const [graphData, setGraphData] = useState<GraphData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [jobTitles, setJobTitles] = useState<JobTitleItem[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string>("");

  useEffect(() => {
    setSelectedJobId("");
  }, [categories_id, user_diploma_id]);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setGraphData(null);

    const fetchAndBuild = async () => {
      try {
        const res = await fetch("http://localhost:5000/api/find-paths", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            starting_diploma_id: user_diploma_id,
            category_id: categories_id,
            local: local_lang,
          }),
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const result = await res.json();
        const paths: any[][] = result.data;
        if (!paths || paths.length === 0) throw new Error("No paths found for this selection");

        const jobMap = new Map<string, JobTitleItem>();
        paths.forEach((path) => {
          path.forEach((prog: any) => {
            if (prog.job_titles) {
              prog.job_titles.forEach((jt: JobTitleItem) => {
                if (jt.id && !jobMap.has(jt.id)) {
                  jobMap.set(jt.id, jt);
                }
              });
            }
          });
        });
        setJobTitles(Array.from(jobMap.values()));

        const nodeMap = new Map<string, Node>();
        const edgeSet = new Map<string, Edge>();
        const pathIds: string[][] = [];

        nodeMap.set("start-root", {
          id: "start-root", type: "startNode",
          position: { x: 0, y: 0 },
          data: { _w: START_W, _h: START_H },
        });

        paths.forEach((path) => {
          const pathNodeIds: string[] = [];
          path.forEach((prog: any, i: number) => {
            const nodeId = prog.id;
            pathNodeIds.push(nodeId);
            if (!nodeMap.has(nodeId)) {
              nodeMap.set(nodeId, {
                id: nodeId, type: "programNode",
                position: { x: 0, y: 0 },
                data: {
                  uni_name: prog.uni_name,
                  uni_abrv: prog.uni_abrv,
                  prog_name: prog.prog_name,
                  years_of_study: prog.years_of_study,
                  color1: prog.color1 || "#ff946a",
                  color2: prog.color2 || "#f6f94f",
                  job_titles: prog.job_titles || [],
                  _w: NODE_W,
                  _h: NODE_H,
                },
              });
            }
            const prev = i === 0 ? "start-root" : path[i - 1].id;
            const edgeKey = `${prev}-->${nodeId}`;
            if (!edgeSet.has(edgeKey)) {
              edgeSet.set(edgeKey, {
                id: edgeKey,
                source: prev,
                target: nodeId,
                type: "bezier",
                style: { stroke: "#94a3b8", strokeWidth: 1.5 },
                markerEnd: { type: MarkerType.Arrow, color: "#94a3b8" },
              });
            }
          });
          pathIds.push(pathNodeIds);
        });

        if (cancelled) return;

        const rawNodes = Array.from(nodeMap.values());
        const rawEdges = Array.from(edgeSet.values());
        const layoutedNodes = applyDagreLayout(rawNodes, rawEdges);

        setGraphData({ baseNodes: layoutedNodes, baseEdges: rawEdges, paths: pathIds });
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Unknown error");
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchAndBuild();
    return () => { cancelled = true; };
  }, [categories_id, user_diploma_id, local_lang]);

  return (
    <ReactFlowProvider>
      <PathGraph
        graphData={graphData}
        loading={loading}
        error={error}
        categories={categories}
        diplomas={diplomas}
        jobTitles={jobTitles}
        categories_id={categories_id}
        user_diploma_id={user_diploma_id}
        selectedJobId={selectedJobId}
        onCategoryChange={onCategoryChange}
        onDiplomaChange={onDiplomaChange}
        onJobChange={setSelectedJobId}
      />
    </ReactFlowProvider>
  );
}
