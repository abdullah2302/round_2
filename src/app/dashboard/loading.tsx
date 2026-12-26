import Skeleton from "@/components/Skeleton";

export default function DashboardLoading() {
  return (
    <div aria-busy="true" className="space-y-6">
      <p role="status" className="sr-only">Loading dashboard</p>
      <section className="rounded-2xl bg-brand p-5 sm:p-7">
        <Skeleton className="mb-3 h-4 w-40 bg-white/20" />
        <Skeleton className="h-8 w-3/4 bg-white/20 sm:h-10 sm:w-1/2" />
        <Skeleton className="mt-3 h-5 w-full bg-white/20 sm:w-2/3" />
      </section>
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
        <Skeleton className="h-24 rounded-2xl" />
      </section>
      <section className="panel space-y-4">
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full sm:w-2/3" />
      </section>
      <section className="panel space-y-4">
        <Skeleton className="h-7 w-52" />
        <div className="grid gap-3 sm:grid-cols-2">
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
          <Skeleton className="h-24" />
        </div>
      </section>
    </div>
  );
}
