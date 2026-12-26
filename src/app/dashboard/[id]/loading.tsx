import Skeleton from "@/components/Skeleton";

export default function ApplicationLoading() {
  return (
    <div aria-busy="true" className="space-y-4">
      <p role="status" className="sr-only">Loading application</p>
      <Skeleton className="h-5 w-32" />
      <section className="panel flex flex-col gap-6 sm:flex-row">
        <Skeleton className="h-40 w-40 self-center rounded-2xl sm:h-48 sm:w-48 sm:self-start" />
        <div className="min-w-0 flex-1 space-y-4">
          <Skeleton className="h-9 w-3/4" />
          <Skeleton className="h-5 w-full sm:w-2/3" />
          <Skeleton className="h-5 w-full sm:w-1/2" />
          <Skeleton className="h-5 w-full sm:w-3/5" />
          <Skeleton className="h-5 w-2/3 sm:w-2/5" />
        </div>
      </section>
      <section className="panel space-y-4">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-11 w-full sm:w-2/3" />
        <Skeleton className="h-11 w-32" />
      </section>
    </div>
  );
}
