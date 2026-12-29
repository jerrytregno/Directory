export default function Loading() {
  return (
    <div className="mx-auto min-h-[70vh] w-full max-w-6xl animate-pulse px-4 py-16 sm:px-6">
      <div className="mx-auto h-10 max-w-xl rounded-md bg-line" />
      <div className="mx-auto mt-4 h-4 max-w-md rounded bg-line" />
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div
            key={index}
            className="h-52 rounded-md border border-line bg-white"
          />
        ))}
      </div>
    </div>
  );
}
