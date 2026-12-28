import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import AccountList from "./AccountList";

// name + email in the sidebar card; click to switch account
function AccountMenu() {
  const { user } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <div className="mb-3">
      {open && (
        <>
          <button type="button" aria-label="Close account list" onClick={() => setOpen(false)} className="fixed inset-0 z-40 cursor-default" />
          <div role="dialog" aria-label="Switch account" className="absolute right-0 bottom-[calc(100%-4px)] left-0 z-[41] overflow-hidden rounded-[14px] border border-white/15 bg-panel shadow-[0_-12px_40px_rgba(0,0,0,0.55)]">
            <div className="px-3.5 pt-3 pb-1.5 text-xs font-semibold tracking-wide text-sub uppercase">Switch account</div>
            <AccountList onDone={() => setOpen(false)} />
          </div>
        </>
      )}
      <button type="button" aria-label="Switch account" aria-expanded={open} onClick={() => setOpen(!open)} className="flex w-full min-w-0 cursor-pointer items-center gap-2 text-left">
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-ink">{user?.userName}</span>
          <span className="block truncate text-xs text-sub">{user?.email}</span>
        </span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-sub" aria-hidden="true">
          <path d="M7 15l5 5 5-5M7 9l5-5 5 5" />
        </svg>
      </button>
    </div>
  );
}

export default AccountMenu;
