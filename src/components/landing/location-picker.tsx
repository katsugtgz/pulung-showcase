"use client";

import { useState } from "react";
import {
  getBranches,
  getBranchesByCluster,
  getClusters,
} from "@/lib/catalog-data";
import type { TransmissionType } from "@/lib/catalog-data";
import { buildWhatsAppLink } from "@/lib/wa-router";
import { getCta, getLocationTransmissionHelp } from "@/lib/copy";
import { PinIcon, WhatsappIcon } from "@/components/landing";
import { SectionHeader } from "@/components/ui";
import { FOCUS_RING } from "@/lib/ui";

const TRANSMISSION_OPTIONS: ReadonlyArray<{
  value: TransmissionType;
  label: string;
}> = [
  { value: "manual", label: "Manual" },
  { value: "matic", label: "Matic" },
  { value: "mixed", label: "Kombinasi" },
];

/*
 * Pilih Lokasi (#lokasi) — progressive disclosure via cluster picker (story #15).
 *
 * Cluster A (MERR/Selatan) -> admin +62 851-0087-0957.
 * Cluster B (Manyar/Pusat) -> admin +62 812-3253-1989.
 *
 * All 5 branches remain rendered in the DOM (with `hidden` when unselected)
 * so SEO + scripts/qa/wa-link-correctness.mjs continue to inspect all 5 links.
 * External WhatsApp handoff buttons strictly use bg-[#075E54] (WCAG AAA 7.67:1).
 */
export function LocationPicker() {
  const clusters = getClusters();
  const allBranches = getBranches();
  const [transmission, setTransmission] = useState<
    TransmissionType | undefined
  >(undefined);
  const [selectedClusterId, setSelectedClusterId] = useState<
    string | undefined
  >(undefined);
  const cta = getCta();
  const transmissionHelp = getLocationTransmissionHelp();
  const selectedTransmission = TRANSMISSION_OPTIONS.find(
    (option) => option.value === transmission,
  );
  const selectedCluster = clusters.find((c) => c.id === selectedClusterId);
  const selectedBranches = selectedClusterId
    ? getBranchesByCluster(selectedClusterId)
    : [];
  const selectedBranchCount = selectedBranches.length;
  const waCtaLabel = selectedTransmission
    ? `Chat Admin (${selectedTransmission.label})`
    : cta.branchWa;

  return (
    <section
      id="lokasi"
      aria-labelledby="lokasi-heading"
      className="scroll-mt-32 bg-neutral-50 px-4 py-14 sm:px-6 lg:scroll-mt-24 lg:px-8 lg:py-20"
    >
      <div className="mx-auto max-w-md lg:max-w-7xl">
        <SectionHeader
          id="lokasi-heading"
          eyebrow="5 Cabang · 2 Klaster Area"
          title="Pilih Lokasi"
          description="Lima cabang di dua klaster area Surabaya. Pilih klaster area kamu dulu, lalu langsung chat admin cabang."
        />

        {/* Flat two-column task surface on bg-neutral-50 (zero nested card-in-card chrome) */}
        <div className="mt-10 grid grid-cols-1 overflow-hidden rounded-2xl border border-neutral-200 bg-white shadow-sm lg:grid-cols-[0.95fr_1.05fr]">
          {/* Left column: Steps 1 & 2 */}
          <div className="flex flex-col divide-y divide-neutral-200 lg:border-r lg:border-neutral-200">
            {/* Step 1 — transmission */}
            <div className="p-5 sm:p-6 lg:p-7">
              <div className="mb-3.5 flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-primary font-display text-sm font-bold text-white"
                >
                  1
                </span>
                <h3 className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900">
                  Pilih Transmisi
                </h3>
                <span className="ml-auto text-[13px] font-medium text-neutral-600">
                  Opsional
                </span>
              </div>

              <div
                role="group"
                aria-label="Pilih jenis transmisi"
                className="grid grid-cols-3 gap-2.5"
              >
                {TRANSMISSION_OPTIONS.map(({ value, label }) => {
                  const selected = transmission === value;
                  return (
                    <button
                      key={value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setTransmission((prev) =>
                          prev === value ? undefined : value,
                        )
                      }
                      className={
                        selected
                          ? `min-h-11 rounded-xl border-2 border-primary bg-primary px-2 py-2.5 text-[13px] font-bold text-white shadow-xs transition hover:bg-primary-dark active:scale-[0.98] sm:px-3 sm:text-sm ${FOCUS_RING.light}`
                          : `min-h-11 rounded-xl border border-neutral-500 bg-white px-2 py-2.5 text-[13px] font-semibold text-neutral-900 transition hover:border-primary hover:bg-primary/5 hover:text-primary-dark active:scale-[0.98] sm:px-3 sm:text-sm ${FOCUS_RING.light}`
                      }
                    >
                      {label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-neutral-600">
                {transmissionHelp}
              </p>
            </div>

            {/* Step 2 — cluster selector */}
            <div className="p-5 sm:p-6 lg:p-7">
              <div className="mb-3.5 flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-primary font-display text-sm font-bold text-white"
                >
                  2
                </span>
                <h3 className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900">
                  Pilih Klaster Area
                </h3>
              </div>

              <div
                role="group"
                aria-label="Pilih klaster area"
                className="flex flex-col gap-3"
              >
                {clusters.map((cluster) => {
                  const selected = selectedClusterId === cluster.id;
                  const branchCount = getBranchesByCluster(cluster.id).length;
                  return (
                    <button
                      key={cluster.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() =>
                        setSelectedClusterId((prev) =>
                          prev === cluster.id ? undefined : cluster.id,
                        )
                      }
                      className={
                        selected
                          ? `flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border-2 border-primary bg-primary/[0.06] p-4 text-left transition ${FOCUS_RING.light}`
                          : `flex min-h-14 w-full items-center justify-between gap-3 rounded-xl border border-neutral-500 bg-white p-4 text-left transition hover:border-primary hover:bg-primary/[0.03] ${FOCUS_RING.light}`
                      }
                    >
                      <div className="min-w-0">
                        <span className="block text-sm font-bold leading-snug text-neutral-900 text-pretty">
                          {cluster.region
                            .split(/(\S+\s\/)/g)
                            .filter(Boolean)
                            .map((part) =>
                              /\S+\s\/$/.test(part) ? (
                                <span
                                  key={`${cluster.id}-${part}`}
                                  className="whitespace-nowrap"
                                >
                                  {part}
                                </span>
                              ) : (
                                part
                              ),
                            )}
                        </span>
                        <span className="mt-1 flex flex-col gap-0.5 text-[13px] text-neutral-700 sm:flex-row sm:flex-wrap sm:items-center sm:gap-x-1.5">
                          <span>{branchCount} cabang</span>
                          <span className="hidden sm:inline" aria-hidden="true">
                            ·
                          </span>
                          <span className="whitespace-nowrap">
                            Admin {cluster.whatsapp}
                          </span>
                        </span>
                      </div>
                      <span
                        aria-hidden="true"
                        className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full border-2 transition ${
                          selected
                            ? "border-primary bg-white"
                            : "border-neutral-500 bg-white"
                        }`}
                      >
                        <span
                          className={`h-2.5 w-2.5 rounded-full transition ${
                            selected ? "bg-primary" : "bg-transparent"
                          }`}
                        />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right column: Step 3 branch cards */}
          <div className="flex flex-col border-t border-neutral-200 bg-white p-5 sm:p-6 lg:border-t-0 lg:p-7">
            <div className="mb-4 flex items-center gap-2.5">
              <span
                aria-hidden="true"
                className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-primary font-display text-sm font-bold text-white"
              >
                3
              </span>
              <h3 className="font-display text-lg font-bold uppercase tracking-[0.02em] text-neutral-900">
                Pilih Cabang &amp; Chat Admin
              </h3>
            </div>

            <p className="sr-only" aria-live="polite" aria-atomic="true">
              {selectedCluster
                ? `${selectedBranchCount} cabang tersedia untuk ${selectedCluster.region}.`
                : "Belum ada klaster area dipilih."}
            </p>

            {!selectedClusterId ? (
              <div className="flex flex-1 flex-col items-center justify-center rounded-xl border border-dashed border-neutral-400 bg-neutral-50 px-6 py-10 text-center">
                <span
                  aria-hidden="true"
                  className="mb-3 flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary-dark"
                >
                  <PinIcon className="h-5 w-5" />
                </span>
                <p className="max-w-xs text-sm font-medium leading-relaxed text-neutral-700">
                  Pilih klaster area terlebih dahulu untuk melihat cabang yang
                  tersedia.
                </p>
              </div>
            ) : null}

            <ul aria-label="Daftar cabang">
              {allBranches.map((branch) => {
                const visibleIndex = selectedBranches.findIndex(
                  (b) => b.id === branch.id,
                );
                const visible = visibleIndex !== -1;
                const isFirst = visibleIndex === 0;
                const isLast =
                  visible && visibleIndex === selectedBranches.length - 1;
                return (
                  <li
                    key={branch.id}
                    hidden={!visible}
                    className={
                      !visible
                        ? "hidden"
                        : [
                            isFirst ? "pt-1" : "border-t border-neutral-200 pt-4",
                            isLast ? "pb-0" : "pb-4",
                          ].join(" ")
                    }
                  >
                    <article className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
                      <div className="min-w-0 flex-1">
                        <div className="mb-1 flex flex-wrap items-center gap-2">
                          <h4 className="font-display text-xl font-bold uppercase tracking-[0.02em] text-neutral-900">
                            {branch.name}
                          </h4>
                          {branch.isMain ? (
                            <span className="rounded-full border border-accent/25 bg-accent/10 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wide text-accent-dark">
                              Cabang Utama
                            </span>
                          ) : null}
                        </div>

                        <div className="text-sm text-neutral-700">
                          <div className="flex items-start gap-2">
                            <PinIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary-dark" />
                            <span>{branch.address}</span>
                          </div>
                          {branch.mapsLink ? (
                            <div className="ml-6 mt-0.5">
                              <a
                                href={branch.mapsLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex min-h-11 sm:min-h-9 items-center gap-1 rounded-md text-[13px] font-semibold text-primary-dark hover:text-primary hover:underline ${FOCUS_RING.light}`}
                              >
                                <span>Lihat di Google Maps</span>
                                <span aria-hidden="true">↗</span>
                              </a>
                            </div>
                          ) : null}
                        </div>
                      </div>

                      <a
                        href={buildWhatsAppLink({
                          branchId: branch.id,
                          transmission,
                        })}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex min-h-12 w-full flex-shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-xl bg-[#075E54] px-5 py-3 text-sm font-semibold text-white shadow-xs transition hover:bg-[#064a43] active:scale-[0.98] sm:w-auto ${FOCUS_RING.whatsapp}`}
                      >
                        <WhatsappIcon className="h-4 w-4 flex-shrink-0" />
                        <span>{waCtaLabel}</span>
                        <span className="sr-only">
                          {selectedTransmission
                            ? ` via WhatsApp — cabang ${branch.name}`
                            : ` — cabang ${branch.name}`}
                        </span>
                      </a>
                    </article>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
