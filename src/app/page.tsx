export default function Home() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-6">
      <div className="w-full max-w-md rounded-xl border bg-white p-8 shadow-lg">
        <h1 className="mb-4 text-center text-3xl font-bold text-primary">
          Joy Jasa Digital
        </h1>
        <p className="mb-6 text-center text-gray-600">
          Sistem siap digunakan!
          <br />
          <span className="text-sm font-semibold text-blue-600">
            Tailwind v4 Active
          </span>
        </p>
        <button className="w-full rounded-lg bg-primary py-3 font-semibold text-white hover:bg-blue-800">
          Mulai Sekarang
        </button>
      </div>
    </div>
  );
}