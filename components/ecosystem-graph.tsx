"use client";

import { TechnologyIcon, technologyStyle } from "./technology-icon";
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
};

export function EcosystemGraph({
  groups,
  selectedSkill,
  activeLayer,
  layerSyncActive,
  onSelectSkill,
}: {
  groups: Group[];
  selectedSkill: string | null;
  activeLayer: StackLayerIndex;
  layerSyncActive: boolean;
  onSelectSkill: (skill: string, keyboard: boolean) => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const [hoveredSkill, setHoveredSkill] = useState<string | null>(null);
  const [curves, setCurves] = useState<EdgeCurve[]>([]);
  const [stageSize, setStageSize] = useState({ width: 0, height: 0 });

  const focusSkill = hoveredSkill ?? selectedSkill;
  const connected = useMemo(
    () => (focusSkill ? new Set(getConnectedSkills(focusSkill)) : new Set<string>()),
    [focusSkill],
  );

  const visibleSkills = useMemo(() => {
    const set = new Set<string>();
    for (const g of groups) {
      for (const s of g.skills) set.add(s);
    }
    return set;
  }, [groups]);

  const focusLinkCount = useMemo(() => {
    if (!focusSkill) return 0;
    let count = 0;
    for (const item of connected) {
      if (visibleSkills.has(item)) count++;
    }
    return count;
  }, [focusSkill, connected, visibleSkills]);

  const edges = useMemo(() => buildEcosystemEdges(visibleSkills), [visibleSkills]);

  const measureEdges = useCallback(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const stageRect = stage.getBoundingClientRect();
    if (!stageRect.width || !stageRect.height) return;

    const centers = new Map<string, { x: number; y: number }>();
    for (const el of stage.querySelectorAll<HTMLButtonElement>("[data-skill]")) {
      const skill = el.dataset.skill!;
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
      });
    }

    setStageSize({ width: stageRect.width, height: stageRect.height });
    setCurves(nextCurves);
  }, [edges]);

  useEffect(() => {
    let raf = requestAnimationFrame(measureEdges);
    const stage = stageRef.current;
    if (!stage || !("ResizeObserver" in window)) {
      return () => cancelAnimationFrame(raf);
    }
    const observer = new ResizeObserver(() => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(measureEdges);
    });
    observer.observe(stage);
    stage.querySelectorAll(".eco-node").forEach(node => observer.observe(node));
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [measureEdges]);

  return (
    <div
      className="ecosystem-stage"
      ref={stageRef}
      data-hovering={focusSkill ? "true" : undefined}
    >
      <div className="eco-header">
        <span className="label muted">
          {focusSkill
            ? `${visibleSkills.size} nodes · ${focusLinkCount} linked to ${focusSkill}`
            : `${visibleSkills.size} technologies · Select a node to inspect`}
        </span>
        <div className="eco-legend" aria-hidden="true">
          <span className="eco-legend-item is-active">
            <i /> Active path
          </span>
          <span className="eco-legend-item is-layer">
            <i /> {LAYER_LABELS[activeLayer]}
          </span>
        </div>
      </div>

      {stageSize.width > 0 && curves.length > 0 && (
        <svg
          className="eco-edges"
          width={stageSize.width}
          height={stageSize.height}
          viewBox={`0 0 ${stageSize.width} ${stageSize.height}`}
          aria-hidden="true"
        >
          {curves.map(curve => {
            const hot = Boolean(focusSkill && (curve.from === focusSkill || curve.to === focusSkill));
            const selected = Boolean(
              selectedSkill && (curve.from === selectedSkill || curve.to === selectedSkill),
            );
            const layerMatch =
              layerSyncActive &&
              (getSkillMeta(curve.from).layer === activeLayer ||
                getSkillMeta(curve.to).layer === activeLayer);
            return (
              <path
                key={curve.key}
                d={curve.d}
                data-selected={selected || undefined}
                className={`eco-edge${hot ? " is-hot" : ""}${layerMatch ? " is-layer" : ""}`}
              />
            );
          })}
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
                const isFocused = focusSkill === name;
                const isConnected = connected.has(name);
                const isLayerMatch = layerSyncActive && meta.layer === activeLayer;
                const isDimmed = Boolean(hoveredSkill) && !isFocused && !isConnected;

                return (
                  <div key={name} className="skill-option">
                    <button
                      data-skill={name}
                      id={isSelected ? "selected-skill" : undefined}
                      type="button"
                      style={technologyStyle(name)}
                      className={`eco-node${isConnected ? " is-connected" : ""}${isLayerMatch ? " is-layer-match" : ""}${isDimmed ? " is-dimmed" : ""}`}
                      aria-pressed={isSelected}
                      aria-expanded={isSelected}
                      onClick={event => onSelectSkill(name, event.detail === 0)}
                      onMouseEnter={() => setHoveredSkill(name)}
                      onMouseLeave={() => setHoveredSkill(null)}
                      onFocus={() => setHoveredSkill(name)}
                      onBlur={() => setHoveredSkill(null)}
                    >
                      <TechnologyIcon name={name} tile />
                      <span className="eco-node-body">
                        <strong>{name}</strong>
                        <small>{meta.role}</small>
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
