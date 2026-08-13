import { RegistrationForm } from "@/components/RegistrationForm";

export default function Home() {
  return (
    <main className="flex-grow grid-bg">
      {/* Hero Section */}
      <section className="max-w-container-max mx-auto px-margin-lg py-24 min-h-[819px] flex flex-col md:flex-row items-center gap-16" id="overview">
        <div className="flex-1 w-full flex justify-center">
          <div className="relative w-full max-w-md aspect-square">
            <img 
              alt="High-fidelity 3D Python data structure wireframe" 
              className="w-full h-full object-contain wireframe-border p-2 bg-background-matte shadow-neon" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCeOLubsrErfLWTuEImJNzyTpCwT8puikli1T73snOkx2p9y5DOn9eW2GseZ3AhE-NZoBoR0GrwJi6SG4NIQA5TyXqxk6CvlkF5q2QvR8EXURNReNiXV98etlqJszspPJu4Fd8ZikEKV7yTch8itj1i_oQbajAMZjUMDYmYW4LUqIyb5n00DxeEMw1bgW3CQf9gMPZY6C7GUP3aTPS_L1zHjrZPxwGzJthUuUnE5RdzcrlilYMCTszg"
            />
          </div>
        </div>
        <div className="flex-1 flex flex-col gap-8">
          <div className="text-label-sm font-sans text-primary-fixed tracking-widest uppercase">Live online cohort</div>
          <h1 className="text-display-hero-mobile md:text-display-hero font-display uppercase">Python Bootcamp</h1>
          <p className="text-body-lg font-sans text-on-surface-variant">
            A practical cohort for beginners and working professionals who want to build real Python, API, database, and deployment skills.
          </p>
          <div className="flex gap-4 pt-4">
            <a className="cta-btn px-6 py-3 text-label-sm font-sans uppercase flex items-center gap-2" href="#apply">
              INITIATE SEQUENCE
              <span className="material-symbols-outlined text-[16px]">chevron_right</span>
            </a>
            <a className="wireframe-border px-6 py-3 text-label-sm font-sans text-primary hover:text-primary-fixed hover:bg-surface-variant transition-all duration-300 uppercase" href="#curriculum">
              View curriculum
            </a>
          </div>
        </div>
      </section>

      {/* Course Info (Learn by building) */}
      <section className="max-w-container-max mx-auto px-margin-lg py-24 border-t border-grid-line" id="curriculum">
        <div className="mb-12">
          <div className="text-label-sm font-sans text-primary-fixed tracking-widest mb-2 uppercase">Course info</div>
          <div className="mb-6 w-16 h-16 wireframe-border p-1 bg-background-matte">
            <img 
              alt="Technical data node icon" 
              className="w-full h-full object-cover" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAqKXHgKKSm1vg37Cp0YE-o2VJumjfvInqF1Go9DlzQAk93ixzrxhM60_dBZBQsvWEBPHBbhmRFhxQ5K7hXYDfJAw9W15-jUqcASS-g-WU6KRLTCbB8jr770qvIO3fxjqSF9217kwFus-A97_6LtXJuZeeiiwlErLAb4G4lMNHn8QIjryEH-acJSfJGfUfGIrH28rR_xOltHWHoApH1-Be9p54i6tat3Ql2QJXjQdG-3i-Bc5-2ua1m"
            />
          </div>
          <h2 className="text-headline-lg font-display uppercase mb-4">Learn by building</h2>
          <p className="text-body-md font-sans text-on-surface-variant max-w-2xl">
            The program focuses on production habits: clean code, validation, database modeling, payments, notifications, and deployment.
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-grid-line border border-grid-line">
          {/* Module 1 */}
          <div className="bg-background-matte p-8 flex flex-col gap-4 group hover:bg-surface transition-colors duration-300">
            <div className="flex justify-between items-center text-label-sm font-sans text-text-muted border-b border-grid-line pb-2">
              <span>MODULE_01</span>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary-fixed animate-pulse"></span> ONLINE
              </span>
            </div>
            <h3 className="text-headline-md font-display uppercase mt-4">Python foundations</h3>
            <p className="text-body-md font-sans text-on-surface-variant mb-4 flex-grow">
              &gt; Hands-on lessons with review-ready assignments and project checkpoints.
            </p>
            <span className="material-symbols-outlined text-primary-fixed opacity-0 group-hover:opacity-100 transition-opacity">terminal</span>
          </div>
          {/* Module 2 */}
          <div className="bg-background-matte p-8 flex flex-col gap-4 group hover:bg-surface transition-colors duration-300">
            <div className="flex justify-between items-center text-label-sm font-sans text-text-muted border-b border-grid-line pb-2">
              <span>MODULE_02</span>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary-fixed animate-pulse"></span> ONLINE
              </span>
            </div>
            <h3 className="text-headline-md font-display uppercase mt-4">APIs with FastAPI</h3>
            <p className="text-body-md font-sans text-on-surface-variant mb-4 flex-grow">
              &gt; Hands-on lessons with review-ready assignments and project checkpoints.
            </p>
            <span className="material-symbols-outlined text-primary-fixed opacity-0 group-hover:opacity-100 transition-opacity">api</span>
          </div>
          {/* Module 3 */}
          <div className="bg-background-matte p-8 flex flex-col gap-4 group hover:bg-surface transition-colors duration-300">
            <div className="flex justify-between items-center text-label-sm font-sans text-text-muted border-b border-grid-line pb-2">
              <span>MODULE_03</span>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary-fixed animate-pulse"></span> ONLINE
              </span>
            </div>
            <h3 className="text-headline-md font-display uppercase mt-4">Databases and SQL</h3>
            <p className="text-body-md font-sans text-on-surface-variant mb-4 flex-grow">
              &gt; Hands-on lessons with review-ready assignments and project checkpoints.
            </p>
            <span className="material-symbols-outlined text-primary-fixed opacity-0 group-hover:opacity-100 transition-opacity">database</span>
          </div>
          {/* Module 4 */}
          <div className="bg-background-matte p-8 flex flex-col gap-4 group hover:bg-surface transition-colors duration-300">
            <div className="flex justify-between items-center text-label-sm font-sans text-text-muted border-b border-grid-line pb-2">
              <span>MODULE_04</span>
              <span className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-primary-fixed animate-pulse"></span> ONLINE
              </span>
            </div>
            <h3 className="text-headline-md font-display uppercase mt-4">Deployment workflow</h3>
            <p className="text-body-md font-sans text-on-surface-variant mb-4 flex-grow">
              &gt; Hands-on lessons with review-ready assignments and project checkpoints.
            </p>
            <span className="material-symbols-outlined text-primary-fixed opacity-0 group-hover:opacity-100 transition-opacity">cloud_upload</span>
          </div>
        </div>
      </section>

      {/* Registration Section */}
      <RegistrationForm />
    </main>
  );
}
