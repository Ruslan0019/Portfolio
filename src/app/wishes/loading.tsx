export default function WishesLoading() {
  return (
    <div className="min-h-screen bg-darkGray px-6 py-10 lg:px-8">
      <div className="mx-auto max-w-5xl animate-pulse">
        <div className="mb-8 h-4 w-32 rounded bg-white/10" />
        <div className="mb-4 h-10 w-56 rounded bg-white/10" />
        <div className="mb-8 h-64 rounded-2xl bg-white/5" />
        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-48 rounded-2xl bg-white/5" />
          ))}
        </div>
      </div>
    </div>
  );
}
