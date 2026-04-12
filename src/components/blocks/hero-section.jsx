import React from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Sparkles, CalendarDays, MapPin } from "lucide-react";
import { AnimatedGroup } from "@/components/ui/animated-group";
// eslint-disable-next-line no-unused-vars
import { cn } from "@/lib/utils";

const transitionVariants = {
  item: {
    hidden: {
      opacity: 0,
      filter: "blur(12px)",
      y: 12,
    },
    visible: {
      opacity: 1,
      filter: "blur(0px)",
      y: 0,
      transition: {
        type: "spring",
        bounce: 0.3,
        duration: 1.5,
      },
    },
  },
};

export function HeroSection() {
  return (
    <section className="relative overflow-hidden">
      {/* Ambient light effects */}
      <div
        aria-hidden
        className="absolute inset-0 pointer-events-none isolate opacity-50 hidden lg:block z-[1]"
      >
        <div
          className="w-[35rem] h-[80rem] -translate-y-[350px] absolute left-0 top-0 -rotate-45 rounded-full"
          style={{
            background:
              "radial-gradient(68.54% 68.72% at 55.02% 31.46%, hsla(220,80%,60%,.08) 0, hsla(220,60%,40%,.02) 50%, hsla(220,40%,30%,0) 80%)",
          }}
        />
        <div
          className="h-[80rem] absolute right-0 top-0 w-56 -rotate-45 rounded-full"
          style={{
            background:
              "radial-gradient(50% 50% at 50% 50%, hsla(220,80%,60%,.06) 0, hsla(220,40%,30%,.02) 80%, transparent 100%)",
          }}
        />
      </div>

      <div className="relative pt-20 md:pt-32 pb-20 md:pb-32">
        {/* Background image with gradient overlay */}
        <AnimatedGroup
          variants={{
            container: {
              visible: {
                transition: { delayChildren: 1 },
              },
            },
            item: {
              hidden: { opacity: 0, y: 20 },
              visible: {
                opacity: 1,
                y: 0,
                transition: { type: "spring", bounce: 0.3, duration: 2 },
              },
            },
          }}
          className="absolute inset-0 -z-20"
        >
          <img
            src="/images/hero-bg.png"
            alt=""
            className="absolute inset-0 w-full h-full object-cover opacity-[0.08]"
          />
        </AnimatedGroup>

        {/* White radial gradient fade */}
        <div
          aria-hidden
          className="absolute inset-0 -z-10 size-full"
          style={{
            background: "radial-gradient(125% 125% at 50% 100%, transparent 0%, white 75%)",
          }}
        />

        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center sm:mx-auto lg:mt-0">
            <AnimatedGroup variants={transitionVariants}>
              {/* Pill badge */}
              <Link
                to="/explore"
                className="group mx-auto flex w-fit items-center gap-3 rounded-full border border-gray-200 bg-white p-1 pl-4 shadow-sm hover:shadow-md transition-all duration-300"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#006AFF]" />
                <span className="text-gray-700 text-sm font-medium">
                  Découvrez les événements à venir
                </span>
                <span className="block h-4 w-px bg-gray-200" />
                <div className="bg-gray-50 group-hover:bg-[#006AFF] size-6 overflow-hidden rounded-full transition-colors duration-300">
                  <div className="flex w-12 -translate-x-1/2 duration-500 ease-in-out group-hover:translate-x-0">
                    <span className="flex size-6">
                      <ArrowRight className="m-auto size-3 text-gray-400 group-hover:text-white" />
                    </span>
                    <span className="flex size-6">
                      <ArrowRight className="m-auto size-3 text-white" />
                    </span>
                  </div>
                </div>
              </Link>

              {/* Heading */}
              <h1
                className="mt-8 max-w-4xl mx-auto text-balance text-5xl md:text-6xl lg:mt-16 xl:text-[4.5rem] font-extrabold tracking-tight text-gray-900 leading-[1.1]"
                style={{ fontFamily: "'Inter', -apple-system, sans-serif" }}
              >
                Réservez des{" "}
                <span className="bg-gradient-to-r from-[#006AFF] to-[#0047CC] bg-clip-text text-transparent">
                  événements
                </span>{" "}
                & des{" "}
                <span className="bg-gradient-to-r from-[#006AFF] to-[#00B4D8] bg-clip-text text-transparent">
                  espaces
                </span>{" "}
                uniques
              </h1>

              {/* Subtitle */}
              <p className="mx-auto mt-6 max-w-2xl text-balance text-lg text-gray-500 font-medium leading-relaxed">
                Trouvez et réservez les meilleurs événements et espaces de travail au Maroc.
                Une expérience simple, rapide et sécurisée.
              </p>
            </AnimatedGroup>

            {/* CTA Buttons */}
            <AnimatedGroup
              variants={{
                container: {
                  visible: {
                    transition: {
                      staggerChildren: 0.05,
                      delayChildren: 0.75,
                    },
                  },
                },
                ...transitionVariants,
              }}
              className="mt-10 flex flex-col items-center justify-center gap-3 md:flex-row"
            >
              <Link
                to="/explore"
                className="group inline-flex items-center gap-2 bg-[#006AFF] hover:bg-[#0055DD] text-white font-semibold px-7 py-3.5 rounded-2xl shadow-lg shadow-blue-500/20 hover:shadow-xl hover:shadow-blue-500/30 transition-all duration-300 active:scale-[0.98]"
              >
                <CalendarDays className="w-4 h-4" />
                <span>Explorer les événements</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/explore"
                className="inline-flex items-center gap-2 text-gray-600 hover:text-gray-900 font-semibold px-7 py-3.5 rounded-2xl hover:bg-gray-50 transition-all duration-300 active:scale-[0.98]"
              >
                <MapPin className="w-4 h-4" />
                <span>Voir les espaces</span>
              </Link>
            </AnimatedGroup>

            {/* Stats */}
            <AnimatedGroup
              variants={{
                container: {
                  visible: {
                    transition: {
                      staggerChildren: 0.1,
                      delayChildren: 1.2,
                    },
                  },
                },
                ...transitionVariants,
              }}
              className="mt-16 flex items-center justify-center gap-8 md:gap-16"
            >
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight">
                  500+
                </div>
                <div className="text-xs md:text-sm font-medium text-gray-400 mt-1">
                  Événements
                </div>
              </div>
              <div className="w-px h-10 bg-gray-200" />
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-black text-gray-900 tracking-tight">
                  200+
                </div>
                <div className="text-xs md:text-sm font-medium text-gray-400 mt-1">
                  Espaces
                </div>
              </div>
              <div className="w-px h-10 bg-gray-200" />
              <div className="text-center">
                <div className="text-2xl md:text-3xl font-black text-[#006AFF] tracking-tight">
                  10K+
                </div>
                <div className="text-xs md:text-sm font-medium text-gray-400 mt-1">
                  Utilisateurs
                </div>
              </div>
            </AnimatedGroup>
          </div>
        </div>

        {/* Hero image showcase */}
        <AnimatedGroup
          variants={{
            container: {
              visible: {
                transition: {
                  staggerChildren: 0.05,
                  delayChildren: 0.75,
                },
              },
            },
            ...transitionVariants,
          }}
        >
          <div className="relative mt-16 md:mt-24 overflow-hidden px-4 sm:px-6">
            <div
              aria-hidden
              className="bg-gradient-to-b to-white absolute inset-0 z-10 from-transparent from-35%"
            />
            <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl border border-gray-200/60 p-3 shadow-2xl shadow-gray-300/20 bg-white">
              <img
                className="w-full aspect-[16/9] rounded-2xl object-cover"
                src="/images/hero-bg.png"
                alt="Eventify - Découvrez des événements exceptionnels"
              />
            </div>
          </div>
        </AnimatedGroup>
      </div>
    </section>
  );
}
