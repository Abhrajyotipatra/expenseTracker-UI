import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { MAX_ACCOUNTS } from "../../utils/session";

// saved accounts of this device: switch, remove, add. Used in the sidebar popup and on the phone's More page.
function AccountList({ onDone }) {
  const { user, accounts, switchAccount, removeSaved } = useAuth();
  const navigate = useNavigate();
  const full = accounts.length >= MAX_ACCOUNTS;

  const open = (id) => {
    if (id !== user._id) {
      switchAccount(id);
      navigate("/dashboard");
    }
    onDone?.();
  };

  return (
    <div>
      {accounts.map((a) => {
        const active = a._id === user._id;
        return (
          <div key={a._id} className={`flex items-center gap-1 pr-2 ${active ? "bg-white/[0.06]" : ""}`}>
            <button type="button" onClick={() => open(a._id)} className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 py-2.5 pr-1.5 pl-3.5 text-left">
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-nb text-sm font-bold text-accent">{a.userName?.[0]?.toUpperCase()}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-semibold">{a.userName}</span>
                <span className="block truncate text-[11px] text-sub">{a.email}</span>
              </span>
              {active && (
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="shrink-0 text-accent" aria-label="Current account">
                  <path d="M5 12l5 5 9-10" />
                </svg>
              )}
            </button>
            {!active && (
              <button type="button" aria-label={`Remove ${a.userName}`} title="Remove from this device" onClick={() => removeSaved(a._id)} className="flex h-[26px] w-[26px] shrink-0 cursor-pointer items-center justify-center rounded-md text-sub">
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            )}
          </div>
        );
      })}
      <button
        type="button"
        disabled={full}
        onClick={() => {
          onDone?.();
          navigate("/login");
        }}
        className={`flex w-full items-center gap-2 border-t border-white/[0.08] px-3.5 py-3 text-sm font-semibold ${full ? "cursor-default text-sub" : "cursor-pointer text-accent"}`}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
        {full ? `Limit reached (${MAX_ACCOUNTS} accounts)` : "Add account"}
      </button>
    </div>
  );
}

export default AccountList;
