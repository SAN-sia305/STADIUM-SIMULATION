import { useState } from 'react';
import {
  Bot,
  ChevronDown,
  ChevronRight,
  Cloud,
  Cpu,
  Globe,
  Leaf,
  Microchip,
  Network,
  Radio,
} from 'lucide-react';
import type { SystemId, TechnologyCategory, TechnologyItem } from '../../types/stadium';
import { SYSTEM_TECHNOLOGIES } from '../../utils/technologies';
import { SYSTEMS_METADATA } from '../../utils/constants';

const CATEGORY_ORDER: TechnologyCategory[] = [
  'AI and Machine Learning',
  'Internet of Things (IoT)',
  'Robotics and Automation',
  'Sensors and Embedded Systems',
  'Communication and Networking',
  'Cloud Computing and Data Processing',
  'Energy and Sustainability Technologies',
  'Satellite and Geospatial Technologies',
];

const CATEGORY_ICONS: Record<TechnologyCategory, typeof Cpu> = {
  'AI and Machine Learning': Cpu,
  'Internet of Things (IoT)': Radio,
  'Robotics and Automation': Bot,
  'Sensors and Embedded Systems': Microchip,
  'Communication and Networking': Network,
  'Cloud Computing and Data Processing': Cloud,
  'Energy and Sustainability Technologies': Leaf,
  'Satellite and Geospatial Technologies': Globe,
};

interface TechnologyExplorerProps {
  systemId: SystemId;
  accentColor: string;
}

/**
 * Interactive categorized TECHNOLOGY USED explorer for SYS-00 through SYS-04.
 * Dynamically updates when the active system changes and lets visitors expand
 * individual technology entries to see where it is used, what it does, and its contribution.
 */
export function TechnologyExplorer({
  systemId,
  accentColor,
}: TechnologyExplorerProps) {
  const items = SYSTEM_TECHNOLOGIES[systemId] ?? [];
  const sysMeta = SYSTEMS_METADATA[systemId];
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleItem = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const grouped = CATEGORY_ORDER.map((category) => ({
    category,
    entries: items.filter((item) => item.category === category),
  })).filter((group) => group.entries.length > 0);

  return (
    <div className="space-y-2 rounded-lg border border-slate-800/90 bg-slate-900/55 p-2.5">
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-1.5">
        <div>
          <div
            className="font-mono text-[10px] font-bold uppercase tracking-wider"
            style={{ color: accentColor }}
          >
            TECHNOLOGY USED • {sysMeta.code}
          </div>
          <div className="text-[10px] text-slate-400">
            Click any technology to inspect its role
          </div>
        </div>
        <span className="rounded bg-slate-950 px-1.5 py-0.5 font-mono text-[9px] text-slate-400">
          {items.length} Stack
        </span>
      </div>

      <div className="space-y-2">
        {grouped.map(({ category, entries }) => {
          const CatIcon = CATEGORY_ICONS[category];
          return (
            <div key={category} className="space-y-1">
              <div className="flex items-center gap-1.5 font-mono text-[9px] font-semibold uppercase tracking-wider text-slate-400">
                <CatIcon className="h-3 w-3 shrink-0" style={{ color: accentColor }} />
                <span className="truncate">{category}</span>
              </div>

              <div className="space-y-1">
                {entries.map((tech: TechnologyItem) => {
                  const isOpen = !!expandedIds[tech.id];
                  return (
                    <div
                      key={tech.id}
                      className="overflow-hidden rounded-md border border-slate-800/80 bg-slate-950/70 transition"
                      style={{
                        borderColor: isOpen ? `${accentColor}66` : undefined,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => toggleItem(tech.id)}
                        className="flex w-full items-center justify-between gap-2 px-2.5 py-1.5 text-left transition hover:bg-slate-900/70"
                      >
                        <div className="min-w-0">
                          <div className="truncate text-[11px] font-semibold text-slate-100">
                            {tech.name}
                          </div>
                          {!isOpen && (
                            <div className="truncate text-[10px] text-slate-400">
                              {tech.whereUsed}
                            </div>
                          )}
                        </div>
                        {isOpen ? (
                          <ChevronDown
                            className="h-3.5 w-3.5 shrink-0"
                            style={{ color: accentColor }}
                          />
                        ) : (
                          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-slate-500" />
                        )}
                      </button>

                      {isOpen && (
                        <div className="space-y-1.5 border-t border-slate-800/70 bg-slate-900/40 px-2.5 py-2 text-[10px] leading-snug">
                          <div>
                            <span
                              className="font-mono text-[9px] font-semibold uppercase"
                              style={{ color: accentColor }}
                            >
                              Where Used:{' '}
                            </span>
                            <span className="text-slate-300">
                              {tech.whereUsed}
                            </span>
                          </div>
                          <div>
                            <span className="font-mono text-[9px] font-semibold uppercase text-cyan-300">
                              What It Does:{' '}
                            </span>
                            <span className="text-slate-300">
                              {tech.whatItDoes}
                            </span>
                          </div>
                          <div>
                            <span className="font-mono text-[9px] font-semibold uppercase text-emerald-300">
                              Contribution:{' '}
                            </span>
                            <span className="text-slate-200">
                              {tech.contribution}
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
