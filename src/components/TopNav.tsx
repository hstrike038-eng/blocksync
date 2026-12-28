import { RotateCcw, ChevronDown } from 'lucide-react';
import { RoleView } from '../types/blocksync';

interface TopNavProps {
  activeRole: RoleView;
  onSelectRole: (role: RoleView) => void;
  pendingCount: number;
  inTransitCount: number;
  onResetDemo: () => void;
}

const ROLE_OPTIONS: Array<{
  id: RoleView;
  label: string;
  shortLabel: string;
}> = [
  { id: RoleView.Sales, label: 'Sales Manager', shortLabel: 'Sales' },
  { id: RoleView.Transport, label: 'Transport Board', shortLabel: 'Transport' },
  { id: RoleView.Driver, label: 'Driver Mobile', shortLabel: 'Driver' },
  { id: RoleView.Owner, label: 'Owner Dashboard', shortLabel: 'Owner' },
];

export function TopNav({
  activeRole,
  onSelectRole,
  pendingCount,
  inTransitCount,
  onResetDemo,
}: TopNavProps) {
  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
        {/* Zone 1: Brand wordmark */}
        <button
          type="button"
          onClick={() => onSelectRole(RoleView.Sales)}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-left focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500 rounded-md"
          aria-label="BlockSync home"
        >
          <span
            className="w-8 h-8 rounded-md bg-slate-900 flex items-center justify-center shrink-0"
            aria-hidden="true"
          >
            <svg width="18" height="18" viewBox="0 0 20 20" fill="none">
              <rect x="2" y="11" width="7" height="7" rx="1" fill="#F97316" />
              <rect x="11" y="11" width="7" height="7" rx="1" fill="#FFFFFF" />
              <rect x="6.5" y="2" width="7" height="7" rx="1" fill="#FFFFFF" />
            </svg>
          </span>
          <span className="font-[Barlow] text-xl font-bold tracking-tight text-slate-900">
            BlockSync
          </span>
        </button>

        {/* Zone 2: Desktop Role Switcher tabs */}
        <nav
          className="hidden md:flex items-center gap-1 bg-slate-100 p-1 rounded-lg shrink-0"
          aria-label="Role Switcher"
          role="tablist"
        >
          {ROLE_OPTIONS.map((role) => {
            const isActive = activeRole === role.id;
            const count =
              role.id === RoleView.Transport
                ? pendingCount
                : role.id === RoleView.Driver
                  ? inTransitCount
                  : null;

            return (
              <button
                key={role.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => onSelectRole(role.id)}
                className={`px-3.5 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 flex items-center gap-2 cursor-pointer ${
                  isActive
                    ? 'bg-slate-900 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-white/60'
                }`}
              >
                <span>{role.label}</span>
                {count !== null && count > 0 && (
                  <span
                    className={`font-mono text-xs font-tabular ${
                      isActive ? 'text-orange-400' : 'text-orange-600'
                    }`}
                  >
                    {count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Mobile Role Switcher Dropdown */}
        <div className="md:hidden relative flex-1 max-w-[200px]">
          <label htmlFor="mobile-role-select" className="sr-only">
            Switch Role View
          </label>
          <select
            id="mobile-role-select"
            value={activeRole}
            onChange={(e) => onSelectRole(e.target.value as RoleView)}
            className="w-full appearance-none bg-slate-100 text-slate-900 text-sm font-semibold rounded-lg pl-3 pr-8 py-2.5 min-h-[44px] border border-slate-200 focus:border-orange-500 focus:outline-none"
          >
            <option value={RoleView.Sales}>Sales Manager</option>
            <option value={RoleView.Transport}>
              Transport ({pendingCount} pending)
            </option>
            <option value={RoleView.Driver}>
              Driver ({inTransitCount} active)
            </option>
            <option value={RoleView.Owner}>Owner Dashboard</option>
          </select>
          <ChevronDown
            className="w-4 h-4 text-slate-500 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
        </div>

        {/* Zone 3: Single utility action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onResetDemo}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-slate-600 hover:text-slate-900 hover:bg-slate-100 rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-[40px]"
            aria-label="Reset demo data"
          >
            <RotateCcw className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Reset Demo</span>
          </button>
        </div>
      </div>
    </header>
  );
}
