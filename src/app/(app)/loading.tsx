export default function Loading() {
  return (
    <div role="status" className="animate-pulse space-y-5">
      <span className="sr-only">იტვირთება</span>
      <div className="h-9 w-64 max-w-full rounded-lg bg-sunken" />
      <div className="h-44 rounded-[14px] bg-sunken" />
      <div className="grid gap-5 md:grid-cols-2">
        <div className="h-56 rounded-[14px] bg-sunken" />
        <div className="h-56 rounded-[14px] bg-sunken" />
      </div>
    </div>
  );
}
