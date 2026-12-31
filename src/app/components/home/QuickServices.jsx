"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import ServiceIcon from './ServiceIcon';
import './QuickServices.css';
import { fallbackQuickServices } from "@/lib/public-fallbacks";

function useInView(threshold = 0.1) {
  const ref = useRef(null);
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!window.IntersectionObserver) {
      const fallbackTimer = setTimeout(() => setInView(true), 0);
      return () => clearTimeout(fallbackTimer);
    }
    const observer = new IntersectionObserver(
      ([e]) => { if (e.isIntersecting) setInView(true); },
      { threshold }
    );
    if (ref.current) {
      observer.observe(ref.current);
    }
    const fallbackTimer = setTimeout(() => setInView(true), 600);
    return () => {
      observer.disconnect();
      clearTimeout(fallbackTimer);
    };
  }, [threshold]);
  return [ref, inView];
}

function slugFromService(service) {
  return service.slug || String(service.label || service.title || service.id)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function readQuickServicesResponse(response) {
  const contentType = response.headers.get("content-type") || "";

  if (!contentType.toLowerCase().includes("application/json")) {
    return null;
  }

  const data = await response.json();
  if (!response.ok) {
    return null;
  }

  return data;
}

async function loadQuickServices(signal) {
  const delays = [400, 800, 1200];

  for (let attempt = 0; attempt <= delays.length; attempt += 1) {
    try {
      const response = await fetch("/api/quick-services", {
        cache: "no-store",
        headers: { Accept: "application/json" },
        signal,
      });

      const data = await readQuickServicesResponse(response);
      if (data && data.success && Array.isArray(data.data)) {
        return data;
      }
    } catch (error) {
      if (error.name === "AbortError") throw error;
    }

    if (attempt < delays.length) {
      await new Promise((resolve) => setTimeout(resolve, delays[attempt]));
    }
  }

  // Graceful fallback if development route compilation or network is delayed
  return { success: true, data: fallbackQuickServices, fromFallback: true };
}

export default function QuickServices({ className = "", initialServices, preview = false }) {
  const [headerRef, headerVisible] = useInView(0.1);
  const [gridRef, gridVisible] = useInView(0.05);
  const [isDark, setIsDark] = useState(false);
  const [services, setServices] = useState(initialServices || fallbackQuickServices);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const checkTheme = () => {
      setIsDark(document.documentElement.classList.contains("dark-mode"));
    };
    checkTheme();
    const observer = new MutationObserver(checkTheme);
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  // Fetch from API — update with live services once route is ready
  useEffect(() => {
    // If we already have real data from the server, no need to fetch again
    if (initialServices && initialServices.length > 3 && initialServices !== fallbackQuickServices) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    const fetchServices = async () => {
      setLoading(true);
      try {
        const data = await loadQuickServices(controller.signal);
        if (active && data?.success && Array.isArray(data.data)) {
          setServices(data.data);
          // If fallback was used during initial compilation, try once more after a delay
          if (data.fromFallback) {
            setTimeout(async () => {
              if (!active) return;
              try {
                const retryRes = await fetch("/api/quick-services", {
                  cache: "no-store",
                  headers: { Accept: "application/json" },
                  signal: controller.signal,
                });
                const liveData = await readQuickServicesResponse(retryRes);
                if (active && liveData?.success && Array.isArray(liveData.data)) {
                  setServices(liveData.data);
                }
              } catch {
                // Keep fallback data quietly
              }
            }, 2500);
          }
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          // Keep fallback services without breaking the UI
          setServices((prev) => (prev.length ? prev : fallbackQuickServices));
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchServices();

    return () => {
      active = false;
      controller.abort();
    };
  }, [initialServices]);

  const visibleServices = services.slice(0, Math.floor(Math.min(services.length, 8) / 4) * 4);

  return (
    <>

      <section data-theme={isDark ? 'dark' : 'light'} className={`qs-services${preview ? ' qs-home-preview' : ''} transition-colors duration-500 ${className || 'py-12 px-4 sm:px-6'} ${isDark ? 'bg-black' : 'bg-white'}`}>
        <div className="max-w-6xl mx-auto">


          {/* Header */}
          <div
            ref={headerRef}
            className={preview ? "mb-8 flex flex-col gap-4 text-left sm:flex-row sm:items-end sm:justify-between" : "text-center mb-8"}
            style={{
              opacity: headerVisible ? 1 : 0,
              transform: headerVisible ? "translateY(0)" : "translateY(24px)",
              transition: "opacity 0.7s ease, transform 0.7s ease",
            }}
          >
            <div className={preview ? "text-left" : ""}>
            <p className={`text-xs uppercase tracking-widest mb-1 font-black ${isDark ? 'text-[var(--brand-blue)]' : 'text-[var(--brand-blue-dark)]'}`}>
              At Your Doorstep
            </p>
            <h2 className={`text-2xl sm:text-3xl font-black tracking-wide mb-2 ${isDark ? 'text-white' : 'text-zinc-900'}`}>
              Quick Home Services
            </h2>
            <div className={`w-8 h-0.5 mb-3 rounded ${preview ? "" : "mx-auto"} ${isDark ? 'bg-[var(--brand-blue)]' : 'bg-[var(--brand-blue-dark)]'}`} />
            <p className={`text-xs sm:text-sm max-w-md leading-relaxed font-medium ${preview ? "" : "mx-auto"} ${isDark ? 'text-gray-400' : 'text-gray-600'}`}>
              Everything your home needs — one call away. Book trusted professionals instantly.
            </p>
            </div>
            {preview && <Link href="/quick" className="inline-flex min-h-12 items-center justify-center gap-2 self-start rounded-lg bg-[#168fe5] px-5 py-3 font-serif text-sm font-bold text-white shadow-[0_5px_14px_rgba(22,143,229,.3)] transition hover:bg-[#0879cf] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-blue-700 sm:self-auto">View All Services <span aria-hidden="true">→</span></Link>}
          </div>

          {/* Service cards */}
          <div
            ref={gridRef}
            className="qs-services-grid"
            aria-busy={loading}
          >
            {loading
              ? /* Loading cards match the two-row preview. */
                Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="qs-card qs-loading-card"
                    aria-hidden="true"
                  >
                    <div className="qs-service-art qs-skeleton" />
                    <div className="qs-service-body">
                      <div className="qs-skeleton" style={{ width: '75%', height: 20 }} />
                      <div className="qs-skeleton" style={{ width: '100%', height: 38 }} />
                    </div>
                  </div>
                ))
              : visibleServices.map((service, i) => (
                  <Link
                    key={service.id}
                    href={`/quick/${slugFromService(service)}`}
                    className="qs-card qs-grid-item"
                    style={{
                      animationDelay: `${i * 0.04}s`,
                      animationPlayState: gridVisible ? "running" : "paused",
                      textDecoration: 'none',
                    }}
                  >
                    <span className="qs-service-art">
                      <ServiceIcon service={service} size={96} className="qs-icon" fillImage />
                    </span>
                    <span className="qs-service-body">
                      <span className="qs-label">{service.label || service.title || service.name}</span>
                      <span className="qs-card-action">View Service <span aria-hidden="true">→</span></span>
                    </span>
                  </Link>
                ))
            }
          </div>

          {/* View All Button */}
          <div
            className={preview ? "hidden" : "text-center mt-8"}
            style={{
              opacity: headerVisible ? 1 : 0,
              transform: headerVisible ? "translateY(0)" : "translateY(16px)",
              transition: "opacity 0.7s ease 0.4s, transform 0.7s ease 0.4s",
            }}
          >
            <Link
              href="/quick"
              className="inline-flex items-center gap-2 px-8 py-3 text-xs font-black uppercase tracking-widest rounded transition-all duration-300 shadow-md hover:shadow-xl hover:scale-105 active:scale-95 bg-[var(--brand-blue)] text-black hover:bg-[var(--brand-blue-dark)]"
            >
              View More Services
              <svg
                className="w-3.5 h-3.5"
                fill="none" stroke="currentColor" viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M17 8l4 4m0 0l-4 4m4-4H3" />
              </svg>
            </Link>
          </div>

        </div>
      </section>
    </>
  );
}
