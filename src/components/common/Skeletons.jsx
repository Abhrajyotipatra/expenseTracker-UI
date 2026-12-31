import GlassCard from "./GlassCard";

// grey shimmering blocks that look like the page while its data loads
const Sk = ({ className = "", style }) => <div aria-hidden="true" className={`sk ${className}`} style={style} />;

function Head({ button = true, sub = true }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <Sk className="h-7 w-44" />
        {sub && <Sk className="mt-2.5 h-4 w-64 max-w-full" />}
      </div>
      {button && <Sk className="h-10 w-32" />}
    </div>
  );
}

const Wrap = ({ label, children }) => (
  <div role="status" aria-busy="true" aria-label={`Loading ${label}`}>
    {children}
  </div>
);

function StatCard() {
  return (
    <GlassCard className="min-w-[220px] flex-1 !rounded-[20px] p-[22px]">
      <Sk className="h-4 w-28" />
      <Sk className="mt-3 h-8 w-40" />
      <Sk className="mt-3 h-3.5 w-24" />
    </GlassCard>
  );
}

function ListRows({ count = 4 }) {
  return Array.from({ length: count }, (_, i) => (
    <div key={i} className="flex items-center justify-between gap-3 border-t border-white/[0.06] py-3.5">
      <div className="flex items-center gap-3">
        <Sk className="h-2.5 w-2.5 !rounded-full" />
        <div>
          <Sk className="h-4 w-32" />
          <Sk className="mt-2 h-3 w-44 max-w-full" />
        </div>
      </div>
      <Sk className="h-4 w-16" />
    </div>
  ));
}

export function DashboardSkeleton() {
  return (
    <Wrap label="dashboard">
      <Head />
      <div className="my-5 flex flex-wrap gap-4">
        <StatCard />
        <StatCard />
        <StatCard />
      </div>
      <div className="flex flex-wrap gap-5">
        <GlassCard className="min-w-[340px] flex-1 p-5">
          <Sk className="h-5 w-48" />
          <div className="mt-4 flex flex-wrap items-center gap-6">
            <Sk className="h-[170px] w-[170px] !rounded-full" />
            <div className="min-w-[140px] flex-1">
              <Sk className="h-4 w-full" />
              <Sk className="mt-3 h-4 w-full" />
              <Sk className="mt-3 h-4 w-full" />
              <Sk className="mt-3 h-4 w-3/4" />
            </div>
          </div>
        </GlassCard>
        <GlassCard className="min-w-[340px] flex-1 p-5">
          <Sk className="h-5 w-40" />
          <div className="mt-4 flex h-[200px] items-end gap-4">
            {[60, 100, 80].map((h, i) => (
              <Sk key={i} className="flex-1" style={{ height: `${h}%` }} />
            ))}
          </div>
        </GlassCard>
      </div>
      <GlassCard className="mt-5 p-5">
        <Sk className="h-5 w-36" />
        <ListRows count={4} />
      </GlassCard>
    </Wrap>
  );
}

export function ExpensesSkeleton() {
  return (
    <Wrap label="expenses">
      <Head />
      <GlassCard className="mt-5 flex flex-wrap items-end gap-3 p-4">
        <Sk className="h-[42px] min-w-[180px] flex-1" />
        <Sk className="h-[42px] w-[150px]" />
        <Sk className="h-[42px] w-[150px]" />
        <Sk className="h-[42px] w-[130px]" />
      </GlassCard>
      <div className="mt-4 flex gap-2 overflow-hidden">
        {[70, 90, 80, 76, 84].map((w, i) => (
          <Sk key={i} className="h-8 shrink-0 !rounded-full" style={{ width: w }} />
        ))}
      </div>
      <GlassCard className="mt-4 px-5 py-2">
        <ListRows count={6} />
      </GlassCard>
    </Wrap>
  );
}

export function AnalyticsSkeleton() {
  return (
    <Wrap label="analytics">
      <Head button={false} />
      <div className="my-5 flex flex-wrap gap-4">
        <StatCard />
        <StatCard />
        <StatCard />
        <StatCard />
      </div>
      <GlassCard className="mb-5 p-5">
        <Sk className="h-5 w-44" />
        <Sk className="mt-5 h-[200px] w-full" />
      </GlassCard>
      <GlassCard className="mb-5 p-5">
        <Sk className="h-5 w-32" />
        <div className="mt-4 grid grid-cols-7 gap-1.5">
          {Array.from({ length: 28 }, (_, i) => (
            <Sk key={i} className="h-[54px]" />
          ))}
        </div>
      </GlassCard>
    </Wrap>
  );
}

export function SavingsSkeleton() {
  return (
    <Wrap label="savings">
      <Head />
      <div className="my-5 flex flex-wrap gap-4">
        <StatCard />
        <StatCard />
        <StatCard />
      </div>
      <GlassCard className="p-5">
        <Sk className="h-5 w-40" />
        {[0, 1, 2].map((i) => (
          <div key={i} className="mt-5">
            <Sk className="h-4 w-full" />
            <Sk className="mt-2.5 h-2.5 w-full" />
          </div>
        ))}
      </GlassCard>
      <GlassCard className="mt-5 p-5">
        <Sk className="h-5 w-32" />
        <div className="mt-4 flex flex-wrap gap-3">
          <Sk className="h-[100px] min-w-[200px] flex-1" />
          <Sk className="h-[100px] min-w-[200px] flex-1" />
          <Sk className="h-[100px] min-w-[200px] flex-1" />
        </div>
        <Sk className="mt-4 h-[84px] w-full" />
      </GlassCard>
    </Wrap>
  );
}

export function BudgetSkeleton() {
  return (
    <Wrap label="budget">
      <Head />
      <GlassCard className="mt-5 p-5">
        <Sk className="h-5 w-44" />
        <Sk className="mt-4 h-3 w-full" />
        <Sk className="mt-3 h-4 w-56" />
      </GlassCard>
      <div className="mt-5 flex flex-wrap gap-4">
        {[0, 1, 2, 3].map((i) => (
          <GlassCard key={i} className="min-w-[300px] flex-1 p-5">
            <Sk className="h-5 w-28" />
            <Sk className="mt-4 h-2.5 w-full" />
            <Sk className="mt-3 h-4 w-40" />
          </GlassCard>
        ))}
      </div>
    </Wrap>
  );
}

export function RecurringSkeleton() {
  return (
    <Wrap label="recurring expenses">
      <Head />
      <div className="my-5 flex flex-wrap gap-4">
        <StatCard />
        <StatCard />
      </div>
      <GlassCard className="px-5 py-2">
        <ListRows count={4} />
      </GlassCard>
    </Wrap>
  );
}

export function NotificationsSkeleton() {
  return (
    <Wrap label="notifications">
      <Head sub={false} />
      <div className="mt-5 flex gap-2 overflow-hidden">
        {[60, 84, 76, 92, 70].map((w, i) => (
          <Sk key={i} className="h-8 shrink-0 !rounded-full" style={{ width: w }} />
        ))}
      </div>
      <Sk className="mt-6 mb-2 h-3 w-16" />
      <GlassCard className="px-5 py-2">
        <ListRows count={4} />
      </GlassCard>
    </Wrap>
  );
}

export function SettingsSkeleton() {
  return (
    <Wrap label="settings">
      <Sk className="h-7 w-36" />
      {[0, 1, 2, 3].map((i) => (
        <GlassCard key={i} className="mt-5 p-6">
          <Sk className="h-5 w-40" />
          <Sk className="mt-3 h-3.5 w-72 max-w-full" />
          <div className="mt-5 flex flex-wrap gap-3">
            <Sk className="h-[42px] min-w-[200px] flex-1" />
            <Sk className="h-[42px] w-28" />
          </div>
        </GlassCard>
      ))}
    </Wrap>
  );
}
