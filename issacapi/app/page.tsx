export default function Home() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,#f5f0e7,white_55%)] px-6 py-14 text-stone-900">
      <div className="mx-auto flex max-w-5xl flex-col gap-8">
        <section className="overflow-hidden rounded-[32px] border border-stone-200 bg-white shadow-[0_30px_80px_rgba(88,62,23,0.08)]">
          <div className="grid gap-8 px-8 py-10 sm:px-10 lg:grid-cols-[1.3fr_0.9fr] lg:px-12">
            <div className="space-y-5">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-emerald-700">
                Isaac API
              </p>
              <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl">
                Next.js API for the clinic mobile app.
              </h1>
              <p className="max-w-2xl text-base leading-7 text-stone-600 sm:text-lg">
                This service runs on Vercel, connects to MongoDB Atlas with
                server-side environment variables, and handles patient record
                reads and writes for the React Native app.
              </p>
            </div>

            <div className="rounded-[28px] bg-stone-950 p-6 text-stone-100">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-amber-300">
                Endpoints
              </p>
              <div className="mt-5 space-y-4 text-sm">
                <div>
                  <p className="font-mono text-emerald-300">GET /api/health</p>
                  <p className="mt-1 text-stone-300">
                    Confirms the deployment can reach MongoDB.
                  </p>
                </div>
                <div>
                  <p className="font-mono text-emerald-300">GET /api/patients</p>
                  <p className="mt-1 text-stone-300">
                    Lists patients and supports name, mobile, and date filters.
                  </p>
                </div>
                <div>
                  <p className="font-mono text-emerald-300">POST /api/patients</p>
                  <p className="mt-1 text-stone-300">
                    Creates a patient visit with medicines and visit date.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="grid gap-5 md:grid-cols-3">
          <div className="rounded-[24px] border border-stone-200 bg-[#fff8ee] p-6">
            <p className="text-sm font-semibold text-emerald-700">1. Vercel env</p>
            <p className="mt-3 text-sm leading-6 text-stone-600">
              Add <code>MONGODB_URI</code> in the Vercel project settings.
            </p>
          </div>
          <div className="rounded-[24px] border border-stone-200 bg-[#f5fbf8] p-6">
            <p className="text-sm font-semibold text-emerald-700">2. Deploy API</p>
            <p className="mt-3 text-sm leading-6 text-stone-600">
              Deploy this project and copy the production URL.
            </p>
          </div>
          <div className="rounded-[24px] border border-stone-200 bg-[#f9f5ff] p-6">
            <p className="text-sm font-semibold text-emerald-700">3. Mobile app</p>
            <p className="mt-3 text-sm leading-6 text-stone-600">
              Set <code>EXPO_PUBLIC_API_URL</code> in the app to the deployed
              API base URL.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
