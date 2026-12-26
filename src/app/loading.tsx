import Skeleton from "@/components/Skeleton";

export default function Loading() {
  return (
    <div aria-busy="true" className="space-y-12">
      <p role="status" className="sr-only">Loading page</p>
      <section className="grid gap-8 rounded-3xl bg-brand p-6 sm:p-12 lg:grid-cols-2">
        <div className="space-y-4 py-4">
          <Skeleton className="h-10 w-4/5 bg-white/20 sm:h-14" />
          <Skeleton className="h-5 w-3/5 bg-white/20" />
          <Skeleton className="h-11 w-32 rounded-lg bg-accent/70" />
        </div>
        <div className="space-y-3">
          <Skeleton className="h-16 bg-white/20" />
          <Skeleton className="h-16 bg-white/20" />
          <Skeleton className="h-16 bg-white/20" />
        </div>
      </section>
      <section className="space-y-5">
        <Skeleton className="mx-auto h-8 w-2/3 sm:w-1/3" />
        <div className="grid gap-4 md:grid-cols-3">
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
          <Skeleton className="h-36" />
        </div>
      </section>
    </div>
  );
}
