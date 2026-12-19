"use client";

export const INFORMATION_TABS = [
  { id: "comunidad", label: "Participar" },
  { id: "datos", label: "Datos" },
  { id: "investigacion", label: "Investigación" },
] as const;
export type InformationTab = typeof INFORMATION_TABS[number]["id"];

export function isInformationTab(value: string | null): value is InformationTab {
  return INFORMATION_TABS.some(tab => tab.id === value);
}

export default function InformationTabs({ current, onChange }: {
  current: InformationTab; onChange: (tab: InformationTab) => void;
}) {
  return <div role="tablist" aria-label="Secciones de información" className="mv-information-tabs">
    {INFORMATION_TABS.map((tab, index) => <button key={tab.id} id={`information-tab-${tab.id}`}
      role="tab" type="button" aria-selected={current === tab.id}
      aria-controls="information-content" tabIndex={current === tab.id ? 0 : -1}
      onClick={() => onChange(tab.id)}
      onKeyDown={event => {
        let next: number;
        if (event.key === "ArrowRight") next = (index + 1) % INFORMATION_TABS.length;
        else if (event.key === "ArrowLeft") next = (index + INFORMATION_TABS.length - 1) % INFORMATION_TABS.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = INFORMATION_TABS.length - 1;
        else return;
        event.preventDefault();
        onChange(INFORMATION_TABS[next].id);
        const buttons = event.currentTarget.parentElement?.querySelectorAll<HTMLButtonElement>('[role="tab"]');
        buttons?.[next]?.focus();
      }}>{tab.label}</button>)}
  </div>;
}
