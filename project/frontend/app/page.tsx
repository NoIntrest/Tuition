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
    <main>
      <section className="relative min-h-[88vh] overflow-hidden bg-ink text-white">
        <Image
          src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1800&q=85"
          alt="Laptop showing an online programming class"
          fill
          priority
          sizes="100vw"
          className="object-cover opacity-45"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-ink/65 via-ink/50 to-ink" />
        <div className="pointer-events-none absolute right-[-8rem] top-10 hidden opacity-20 lg:block">
          <Image
            src="/logo.png"
            alt=""
            width={720}
            height={720}
            aria-hidden
            className="h-auto w-[32rem] object-contain blur-[1px]"
          />
        </div>
        <div className="relative mx-auto flex min-h-[88vh] max-w-6xl flex-col justify-center px-4 pb-20 pt-24 sm:px-6 lg:px-8">
          <div className="mb-10 flex w-fit items-center gap-4">
            <div className="relative">
              <div className="absolute inset-0 rounded-full bg-leaf/20 blur-2xl" />
              <Image
                src="/logo.png"
                alt="Trauma Tantrum logo"
                width={180}
                height={56}
                priority
                className="relative h-12 w-auto object-contain drop-shadow-[0_10px_28px_rgba(136,255,79,0.18)] sm:h-14"
              />
            </div>
            <div className="h-px w-12 bg-gradient-to-r from-leaf/80 to-transparent" />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-sun">
                Trauma Tantrum
              </p>
              <p className="mt-1 text-sm text-slate-200/90">Python Bootcamp Registration</p>
            </div>
          </div>
          <p className="mb-4 text-sm font-semibold uppercase tracking-wide text-sun">
            Live online cohort
          </p>
          <h1 className="max-w-3xl text-5xl font-semibold leading-tight sm:text-6xl">
            Python Bootcamp
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-100">
            A practical cohort for beginners and working professionals who want to
            build real Python, API, database, and deployment skills.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#register"
              className="rounded-md bg-sun px-5 py-3 font-semibold text-ink transition hover:bg-[#e5a733]"
            >
              Register now
            </a>
            <a
              href="#curriculum"
              className="rounded-md border border-white/60 px-5 py-3 font-semibold text-white transition hover:bg-white/10"
            >
              View curriculum
            </a>
          </div>
        </div>
      </section>

      <section id="curriculum" className="bg-[#f8faf8] px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto grid max-w-6xl gap-8 lg:grid-cols-[0.8fr_1fr]">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-coral">
              Course info
            </p>
            <h2 className="mt-3 text-3xl font-semibold text-ink sm:text-4xl">
              Learn by building
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600">
              The program focuses on production habits: clean code, validation,
              database modeling, payments, notifications, and deployment.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {modules.map((module) => (
              <div key={module} className="rounded-lg border border-slate-200 bg-white p-5">
                <p className="text-lg font-semibold text-ink">{module}</p>
                <p className="mt-2 text-sm leading-6 text-slate-600">
                  Hands-on lessons with review-ready assignments and project checkpoints.
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <RegistrationForm />
    </main>
  );
}
