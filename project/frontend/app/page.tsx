import Image from "next/image";
import { RegistrationForm } from "@/components/RegistrationForm";

const modules = [
  "Python foundations",
  "APIs with FastAPI",
  "Databases and SQL",
  "Deployment workflow",
];

export default function Home() {
  return (
    <main className="min-h-screen bg-surface font-sans text-foreground selection:bg-primary-container selection:text-white">
      {/* Hero Section */}
      <section className="relative flex min-h-[90vh] flex-col justify-center overflow-hidden">
        {/* Background Gradients & Effects */}
        <div className="absolute inset-0 z-0">
          <div className="absolute -left-[20%] -top-[10%] h-[50%] w-[50%] rounded-full bg-primary-custom/20 blur-[120px]" />
          <div className="absolute -right-[10%] top-[20%] h-[40%] w-[40%] rounded-full bg-primary-container/20 blur-[120px]" />
          <div className="absolute bottom-0 h-1/2 w-full bg-gradient-to-t from-surface to-transparent" />
        </div>

        <div className="relative z-10 mx-auto flex max-w-6xl flex-col items-center justify-center px-4 pt-24 text-center sm:px-6 lg:px-8">
          <div className="mb-6 inline-flex items-center rounded-full border border-primary-container/30 bg-surface-container/50 px-4 py-1.5 text-sm font-medium tracking-wide text-primary-custom backdrop-blur-md">
            <span className="mr-2 h-2 w-2 rounded-full bg-primary-custom shadow-[0_0_8px_rgba(173,198,255,0.8)] animate-pulse" />
            Live online cohort
          </div>
          <h1 className="max-w-4xl font-display text-5xl font-bold leading-tight tracking-tight text-white sm:text-6xl md:text-7xl">
            The Ultimate <br className="hidden sm:block" />
            <span className="bg-gradient-to-r from-primary-custom to-primary-container bg-clip-text text-transparent">
              Python Bootcamp
            </span>
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-slate-300 md:text-xl">
            A practical cohort for beginners and working professionals who want to
            build real Python, API, database, and deployment skills with zero fluff.
          </p>
          <div className="mt-10 flex flex-wrap justify-center gap-4">
            <a
              href="#register"
              className="group relative inline-flex items-center justify-center overflow-hidden rounded-xl bg-primary-container px-8 py-4 font-semibold text-white transition duration-300 hover:scale-105 hover:shadow-[0_0_40px_rgba(77,142,255,0.4)]"
            >
              <span className="absolute inset-0 bg-white/20 opacity-0 transition-opacity group-hover:opacity-100" />
              Secure your seat
            </a>
            <a
              href="#curriculum"
              className="inline-flex items-center justify-center rounded-xl border border-white/10 bg-white/5 px-8 py-4 font-semibold text-white backdrop-blur-md transition hover:bg-white/10"
            >
              Explore curriculum
            </a>
          </div>
        </div>
      </section>

      {/* Curriculum Section */}
      <section id="curriculum" className="relative z-10 bg-surface px-4 py-24 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-6xl gap-16 lg:grid-cols-[0.8fr_1fr]">
          <div className="flex flex-col justify-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-primary-custom">
              Course architecture
            </p>
            <h2 className="mt-4 font-display text-3xl font-bold text-white sm:text-4xl md:text-5xl">
              Learn by building. <br />
              <span className="text-slate-400">Deploy with confidence.</span>
            </h2>
            <p className="mt-6 text-lg leading-relaxed text-slate-400">
              The program focuses on production habits: clean code, validation,
              database modeling, payments, notifications, and deployment.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {modules.map((module, i) => (
              <div
                key={module}
                className="group relative overflow-hidden rounded-2xl border border-white/5 bg-surface-container-high/50 p-6 backdrop-blur-sm transition-all hover:border-primary-container/50 hover:bg-surface-container-high"
              >
                <div className="absolute -right-4 -top-4 h-16 w-16 rounded-full bg-primary-container/10 transition-transform group-hover:scale-[2.5]" />
                <div className="relative z-10">
                  <p className="font-display text-4xl font-bold text-white/10 transition-colors group-hover:text-primary-custom/20">
                    0{i + 1}
                  </p>
                  <p className="mt-4 text-xl font-semibold text-white">{module}</p>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    Hands-on lessons with review-ready assignments and project checkpoints.
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Registration Section */}
      <div className="relative z-10 bg-surface">
        <RegistrationForm />
      </div>
    </main>
  );
}
