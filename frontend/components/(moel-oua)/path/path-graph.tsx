"use client";
import { useState, useMemo } from "react";
import ReactFlow, { Controls, MarkerType } from "reactflow";
import "reactflow/dist/style.css";
import { useLocale, useTranslations } from "next-intl";
import ProgramDetailsSidebar from "@/components/(moel-oua)/ProgramDetailsSidebar";
import { Direction, JobTitle, Option, Program } from "./types";
import { nodeTypes } from "./graph-nodes";
import { PATH_COLORS, START_ID, AutoCenter, buildGraph, pathEdgeIds } from "./graph-layout";

const EDGE_COLOR = "#94a3b8";
const DIMMED_EDGE_COLOR = "#e2e8f0";

interface PathGraphProps {
  paths: Program[][];
  direction: Direction;
  startLabel: string;
  loading: boolean;
  error: string | null;
  categories: Option[];
  diplomas: Option[];
  categoryId: string;
  diplomaId: string;
  canChangeDiploma: boolean;
  onCategoryChange: (id: string) => void;
  onDiplomaChange: (id: string) => void;
  onReset: () => void;
}

const selectClass = "border-2 border-black text-black font-bold text-xs px-2 py-1 rounded-lg outline-none cursor-pointer w-full truncate transition-colors";
const overlayClass = "absolute inset-0 flex items-center justify-center bg-white/90 backdrop-blur-md z-30 p-4";
const messageClass = "border-2 border-black text-black font-bold px-6 py-4 rounded-3xl shadow-[6px_6px_0px_#000] text-sm text-center";

const sameItems = (a: number[], b: number[]) => a.length === b.length && a.every((item, i) => item === b[i]);

export default function PathGraph({
  paths: allPaths, direction, startLabel, loading, error, categories, diplomas,
  categoryId, diplomaId, canChangeDiploma, onCategoryChange, onDiplomaChange, onReset,
}: PathGraphProps) {
  const t = useTranslations("path");
  const dir = useLocale() === "ar" ? "rtl" : "ltr";
  const [activePaths, setActivePaths] = useState<number[]>([]);
  const [jobId, setJobId] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const lastProgram = (path: Program[]) => path[path.length - 1];

  const jobs = useMemo(() => {
    const byId = new Map<string, JobTitle>();
    allPaths.forEach((path) => lastProgram(path).job_titles.forEach((job) => byId.set(job.id, job)));
    return [...byId.values()];
  }, [allPaths]);

  const graph = useMemo(() => {
    const visiblePaths = jobId ? allPaths.filter((path) => lastProgram(path).job_titles.some((job) => job.id === jobId)) : allPaths;
    return visiblePaths.length > 0 ? buildGraph(visiblePaths, direction, startLabel) : null;
  }, [allPaths, jobId, direction, startLabel]);

  const paths = graph?.paths ?? [];
  const selected = graph?.nodes.find((node) => node.id === selectedId)?.data;

  const pathsWhere = (matches: (path: string[]) => boolean) =>
    paths.flatMap((path, index) => (matches(path) ? [index] : []));

  const togglePaths = (indices: number[]) =>
    setActivePaths((current) => (sameItems(current, indices) ? [] : indices));

  const selectJob = (id: string) => {
    setJobId(id);
    setActivePaths([]);
  };

  const { nodes, edges } = useMemo(() => {
    if (!graph) return { nodes: [], edges: [] };

    const highlighting = activePaths.length > 0;
    const nodeColors = new Map<string, string>();
    const edgeColors = new Map<string, string>();
    activePaths.forEach((index) => {
      const color = PATH_COLORS[index % PATH_COLORS.length];
      graph.paths[index].forEach((id) => nodeColors.set(id, color));
      pathEdgeIds(graph.paths[index]).forEach((id) => edgeColors.set(id, color));
    });

    return {
      nodes: graph.nodes.map((node) => {
        const highlighted = highlighting && (node.id === START_ID || nodeColors.has(node.id));
        return {
          ...node,
          data: {
            ...node.data,
            highlighted,
            dimmed: highlighting && !highlighted,
            pathColor: nodeColors.get(node.id),
            onShowDetails: setSelectedId,
          },
        };
      }),
      edges: graph.edges.map((edge) => {
        const activeColor = edgeColors.get(edge.id);
        const color = activeColor ?? (highlighting ? DIMMED_EDGE_COLOR : EDGE_COLOR);
        return {
          ...edge,
          animated: !!activeColor,
          style: { stroke: color, strokeWidth: activeColor ? 3.5 : 1.5 },
          markerEnd: { type: MarkerType.ArrowClosed, color },
        };
      }),
    };
  }, [graph, activePaths]);

  return (
    <div dir={dir} className="w-full flex-1 flex flex-col overflow-hidden select-none">
      <div className="squared-bg relative flex-1 min-h-[380px] overflow-hidden">
        <div className="absolute top-3 inset-x-3 z-20 flex flex-row items-start gap-2 pointer-events-none">
          {canChangeDiploma && (
            <Filter label={t("currentDiploma")} value={diplomaId} onChange={onDiplomaChange} className="bg-amber-200 hover:bg-amber-300">
              {diplomas.map((diploma) => <option key={diploma.id} value={diploma.id}>{diploma.name}</option>)}
            </Filter>
          )}
          <Filter label={t("category")} value={categoryId} onChange={onCategoryChange} className="bg-[#9bf6ff] hover:bg-cyan-200">
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </Filter>
          {jobs.length > 0 && (
            <Filter label={t("targetJob")} value={jobId} onChange={selectJob} className="bg-emerald-200 hover:bg-emerald-300">
              <option value="">{t("allJobs", { count: jobs.length })}</option>
              {jobs.map((job) => <option key={job.id} value={job.id}>{job.title}</option>)}
            </Filter>
          )}
        </div>

        {activePaths.length > 0 && (
          <div className="absolute bottom-14 start-3 z-20 bg-black/90 text-white text-xs font-mono px-3 py-1.5 rounded-2xl border-2 border-white/20 pointer-events-none">
            {t("highlighted", { count: activePaths.length })}
          </div>
        )}
        {loading && (
          <div className={overlayClass}>
            <div className={`${messageClass} bg-amber-300 animate-pulse`}>{t("loading")}</div>
          </div>
        )}
        {error && (
          <div className={overlayClass}>
            <div className={`${messageClass} bg-red-400 flex flex-col items-center gap-3`}>
              {t(error)}
              <button
                onClick={onReset}
                className="px-4 py-2 rounded-xl border-2 border-black bg-white text-black font-black text-xs uppercase shadow-[3px_3px_0px_#000] cursor-pointer active:translate-y-0.5 active:shadow-none transition-all"
              >
                {t("startOver")}
              </button>
            </div>
          </div>
        )}

        <div dir="ltr" className="absolute inset-x-0 bottom-0 top-20">
          <ReactFlow
            nodes={nodes}
            edges={edges}
            nodeTypes={nodeTypes}
            onNodeClick={(_, node) => togglePaths(pathsWhere((path) => node.id === START_ID || path.includes(node.id)))}
            onEdgeClick={(_, edge) => togglePaths(pathsWhere((path) => pathEdgeIds(path).includes(edge.id)))}
            onPaneClick={() => setActivePaths([])}
            minZoom={0.1}
            maxZoom={2}
            proOptions={{ hideAttribution: true }}
          >
            <AutoCenter graph={graph} />
            <Controls position="bottom-right" fitViewOptions={{ nodes: [{ id: START_ID }], maxZoom: 1, duration: 400 }} />
          </ReactFlow>
        </div>

        <ProgramDetailsSidebar
          program={selected?.program ?? null}
          color1={selected?.color1}
          color2={selected?.color2}
          onClose={() => setSelectedId(null)}
        />
      </div>
    </div>
  );
}

interface FilterProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  className: string;
  children: React.ReactNode;
}

function Filter({ label, value, onChange, className, children }: FilterProps) {
  return (
    <label className="pointer-events-auto flex flex-col gap-1 flex-1 min-w-0 sm:flex-none sm:w-56 bg-white border-2 border-black rounded-xl shadow-[3px_3px_0px_#000] px-2 py-1.5">
      <span className="text-[9px] font-mono uppercase font-black text-slate-700 truncate">{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value)} className={`${selectClass} ${className}`}>
        {children}
      </select>
    </label>
  );
}
