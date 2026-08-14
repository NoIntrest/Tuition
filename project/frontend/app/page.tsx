"use client";

import { RegistrationForm } from "@/components/RegistrationForm";
import { COURSE_OPTIONS } from "@/lib/courses";

export default function Home() {
  const availableCourses = COURSE_OPTIONS.filter(course => course.id !== "trial");

  return (
    <main className="flex-grow bg-bg-light">
      {/* Hero Section */}
      <section className="bg-bg-light border-b border-border-color" id="overview">
        <div className="max-w-7xl mx-auto px-6 py-20 flex flex-col-reverse md:flex-row items-center gap-12">
          <div className="flex-1 flex flex-col gap-6">
            <h1 className="text-4xl md:text-5xl font-bold text-text-primary leading-tight">
              Launch Your Career with the Python Bootcamp
            </h1>
            <p className="text-lg text-text-secondary">
              A practical cohort for beginners and working professionals who want to build real Python, API, database, and deployment skills.
            </p>
            <div className="flex flex-wrap gap-4 pt-4">
              <a className="btn-primary" href="#apply">
                Enroll for Free
              </a>
            </div>
            <p className="text-sm text-text-secondary mt-2 font-medium">
              <span className="font-bold text-text-primary">30+</span> already enrolled
            </p>
          </div>
          <div className="flex-1 w-full flex justify-center">
            <div className="w-full max-w-lg aspect-[4/3] rounded-lg overflow-hidden shadow-card">
              <img 
                alt="Students learning Python" 
                className="w-full h-full object-cover" 
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Course Info (Learn by building) */}
      <section className="bg-bg-gray py-20" id="curriculum">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-12 text-center md:text-left">
            <h2 className="text-3xl font-bold text-text-primary mb-4">What you will learn</h2>
            <p className="text-lg text-text-secondary max-w-3xl">
              The program focuses on production habits: clean code, validation, database modeling, payments, notifications, and deployment.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Module 1 */}
            <div className="bg-white rounded-lg p-8 shadow-card border border-border-color flex flex-col">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-brand-blue mb-4">
                <span className="material-symbols-outlined">terminal</span>
              </div>
              <h3 className="text-xl font-bold text-text-primary mb-3">Python Foundations</h3>
              <p className="text-text-secondary flex-grow">
                Master the basics of Python programming, including data structures, functions, and object-oriented concepts. Hands-on lessons with review-ready assignments.
              </p>
            </div>
            {/* Module 2 */}
            <div className="bg-white rounded-lg p-8 shadow-card border border-border-color flex flex-col">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-brand-blue mb-4">
                <span className="material-symbols-outlined">api</span>
              </div>
              <h3 className="text-xl font-bold text-text-primary mb-3">APIs with FastAPI</h3>
              <p className="text-text-secondary flex-grow">
                Build robust, high-performance APIs using FastAPI. Learn validation, routing, and how to serve data securely.
              </p>
            </div>
            {/* Module 3 */}
            <div className="bg-white rounded-lg p-8 shadow-card border border-border-color flex flex-col">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-brand-blue mb-4">
                <span className="material-symbols-outlined">database</span>
              </div>
              <h3 className="text-xl font-bold text-text-primary mb-3">Databases and SQL</h3>
              <p className="text-text-secondary flex-grow">
                Design scalable database models. Learn SQL fundamentals and integrate databases with your Python applications using ORMs.
              </p>
            </div>
            {/* Module 4 */}
            <div className="bg-white rounded-lg p-8 shadow-card border border-border-color flex flex-col">
              <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center text-brand-blue mb-4">
                <span className="material-symbols-outlined">cloud_upload</span>
              </div>
              <h3 className="text-xl font-bold text-text-primary mb-3">Deployment Workflow</h3>
              <p className="text-text-secondary flex-grow">
                Take your application from local development to a live production environment. Learn CI/CD, containerization, and cloud hosting.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Courses Offered */}
      <section className="bg-bg-light py-20 border-b border-border-color" id="courses">
        <div className="max-w-7xl mx-auto px-6">
          <div className="mb-12 text-center md:text-left">
            <h2 className="text-3xl font-bold text-text-primary mb-4">Courses Offered</h2>
            <p className="text-lg text-text-secondary max-w-3xl">
              Choose the program that best fits your career goals. We offer flexible options for every skill level.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {availableCourses.map((course) => (
              <div key={course.id} className="bg-white rounded-lg p-8 shadow-card border border-border-color flex flex-col hover:shadow-lg transition-shadow duration-300">
                <div className="mb-4">
                  <h3 className="text-2xl font-bold text-text-primary mb-2">{course.label}</h3>
                  <p className="text-text-secondary text-sm h-10">{course.subtitle}</p>
                </div>
                <div className="flex items-baseline gap-2 mb-6 border-b border-border-color pb-6">
                  <span className="text-3xl font-bold text-text-primary">₹{course.price}</span>
                  {course.originalPrice > course.price && (
                    <span className="text-lg text-text-secondary line-through">₹{course.originalPrice}</span>
                  )}
                </div>
                <div className="mt-auto">
                  <a 
                    className="btn-secondary w-full block text-center" 
                    href="#apply"
                    onClick={() => window.dispatchEvent(new CustomEvent('selectCourse', { detail: course.id }))}
                  >
                    Enroll Now
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Registration Section */}
      <RegistrationForm />
    </main>
  );
}
