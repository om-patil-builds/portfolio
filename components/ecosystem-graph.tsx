"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  buildEcosystemEdges,
  getConnectedSkills,
  getSkillMeta,
  LAYER_LABELS,
  type StackLayerIndex,
} from "@/lib/skills-ecosystem";

type Group = { title: string; skills: string[] };

type EdgeCurve = {
  key: string;
  from: string;
  to: string;
  d: string;
  hot: boolean;
  layerMatch: boolean;
};

export function EcosystemGraph({
  groups,
  selectedSkill,
  activeLayer,
  layerSyncActive,
  onSelectSkill,
}: {
  groups: Group[];
  selectedSkill: string;
  activeLayer: StackLayerIndex;
  layerSyncActive: boolean;
  onSelectSkill: (skill: string) => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const nodeRefs = useRef(new Map<string, HTMLButtonElement>());
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const [curves, setCurves] = useState<EdgeCurve[]>([]);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });

  const focusSkill = hoveredSkill ?? selectedSkill;
  const connected = useMemo(() => new Set(getConnectedSkills(focusSkill)), [focusSkill]);

  const visibleSkills = useMemo(() => {
    const set = new Set<string>();
    for (const g of groups) {
      for (const s of g.skills) set.add(s);
    }
    return set;
  }, [groups]);

  const edges = useMemo(() => buildEcosystemEdges(visibleSkills), [visibleSkills]);

  const setNodeRef = useCallback(
    (name: string) => (el: HTMLButtonElement | null) => {
      if (el) nodeRefs.current.set(name, el);
      else nodeRefs.current.delete(name);
    },
    [],
  );

  const measureEdges = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const stageRect = stage.getBoundingClientRect();
    if (!stageRect.width || !stageRect.height) return;

    const centers = new Map<string, { x: number; y: number }>();
    for (const [skill, el] of nodeRefs.current) {
      if (!visibleSkills.has(skill)) continue;
      const r = el.getBoundingClientRect();
      centers.set(skill, {
        x: r.left - stageRect.left + r.width * 0.5,
        y: r.top - stageRect.top + r.height * 0.5,
      });
    }

    const nextCurves: EdgeCurve[] = [];
    for (const edge of edges) {
      const a = centers.get(edge.from);
      const b = centers.get(edge.to);
      if (!a || !b) continue;

      const hot =
        edge.from === focusSkill ||
        edge.to === focusSkill;

      const layerMatch =
        layerSyncActive &&
        (getSkillMeta(edge.from).layer === activeLayer || getSkillMeta(edge.to).layer === activeLayer);

      // Gentle cubic Bezier curving smoothly between columns/rows
      const dx = b.x - a.x;
      const dy = b.y - a.y;
      const cx1 = Math.abs(dx) > 36 ? a.x + dx * 0.45 : a.x + 28;
      const cy1 = a.y + dy * 0.08;
      const cx2 = Math.abs(dx) > 36 ? b.x - dx * 0.45 : b.x - 28;
      const cy2 = b.y - dy * 0.08;

      nextCurves.push({
        key: `${edge.from}__${edge.to}`,
        from: edge.from,
        to: edge.to,
        d: `M ${a.x.toFixed(1)} ${a.y.toFixed(1)} C ${cx1.toFixed(1)} ${cy1.toFixed(1)}, ${cx2.toFixed(1)} ${cy2.toFixed(1)}, ${b.x.toFixed(1)} ${b.y.toFixed(1)}`,
        hot,
        layerMatch,
      });
    }

    setStageSize({ width: stageRect.width, height: stageRect.height });
    setCurves(nextCurves);
  }, [edges, focusSkill, activeLayer, layerSyncActive, visibleSkills]);

  useEffect(() => {
    const raf = requestAnimationFrame(measureEdges);
    const stage = stageRef.current;
    if (!stage || !("ResizeObserver" in window)) {
      return () => cancelAnimationFrame(raf);
    }
    const observer = new ResizeObserver(() => requestAnimationFrame(measureEdges));
    observer.observe(stage);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [measureEdges]);

  return (
    <div className="ecosystem-stage glass" ref={stageRef}>
      <div className="eco-header">
        <span className="label muted">Dependency topology · {visibleSkills.size} nodes</span>
        <div className="eco-legend" aria-hidden="true">
          <span className="eco-legend-item is-active">
            <i /> Active path
          </span>
          <span className="eco-legend-item is-layer">
            <i /> {LAYER_LABELS[activeLayer]}
          </span>
        </div>
      </div>

      {stageSize.width >= 640 && curves.length > 0 && (
        <svg
          className="eco-edges"
          width={stageSize.width}
          height={stageSize.height}
          viewBox={`0 0 ${stageSize.width} ${stageSize.height}`}
          aria-hidden="true"
        >
          {curves.map(curve => (
            <path
              key={curve.key}
              d={curve.d}
              className={`eco-edge${curve.hot ? " is-hot" : ""}${curve.layerMatch ? " is-layer" : ""}`}
            />
          ))}
        </svg>
      )}

      <div className="eco-tiers" data-columns={groups.length}>
        {groups.map((group, groupIndex) => (
          <div className="eco-tier" key={group.title}>
            <div className="eco-tier-head">
              <span className="label">{String(groupIndex + 1).padStart(2, "0")}</span>
              <h3>{group.title}</h3>
            </div>
            <div className="eco-tier-nodes">
              {group.skills.map(name => {
                const meta = getSkillMeta(name);
                const isSelected = selectedSkill === name;
                const isConnected = connected.has(name);
                const isLayerMatch = layerSyncActive && meta.layer === activeLayer;

                return (
                  <button
                    key={name}
                    ref={setNodeRef(name)}
                    type="button"
                    className={`eco-node${isConnected ? " is-connected" : ""}${isLayerMatch ? " is-layer-match" : ""}`}
                    aria-pressed={isSelected}
                    onClick={() => onSelectSkill(name)}
                    onMouseEnter={() => setHoveredSkill(name)}
                    onMouseLeave={() => setHoveredSkill(null)}
                    onFocus={() => setHoveredSkill(name)}
                    onBlur={() => setHoveredSkill(null)}
                  >
                    <span className="eco-node-dot" aria-hidden="true" />
                    <span className="eco-node-body">
                      <strong>{name}</strong>
                      <small>{meta.role}</small>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
