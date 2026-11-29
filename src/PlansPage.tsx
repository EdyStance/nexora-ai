import { useState } from "react";
import Icon from "./icons";
import { PLANS, formatHours } from "./config";

interface PlansPageProps {
  onContinue: (plan: string) => void;
  onBack?: () => void;
  currentPlan?: string | null;
}

export default function PlansPage({ onContinue, onBack, currentPlan }: PlansPageProps) {
  const [selected, setSelected] = useState<string>(currentPlan ?? "STARTER");

  const buttonLabel = onBack
    ? selected === currentPlan
      ? "Păstrează planul"
      : "Schimbă planul"
    : "Continuă";

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#080b12] px-6 py-16 text-white">
      <div className="pointer-events-none absolute -top-40 left-1/2 h-[500px] w-[800px] -translate-x-1/2 rounded-full bg-blue-600/10 blur-3xl" />

      <div className="relative mx-auto max-w-6xl">
        {onBack && (
          <button
            onClick={onBack}
            className="mb-8 flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm text-gray-300 transition hover:bg-white/5"
          >
            <Icon name="arrowLeft" size={16} />
            Înapoi la chat
          </button>
        )}

        <div className="mb-14 text-center">
          <h1 className="mb-4 text-4xl font-bold md:text-5xl">
            Alege-ți <span className="text-blue-500">planul.</span>
          </h1>
          <p className="text-gray-400">
            Mai multe credite, reîncărcare mai rapidă. Poți schimba planul oricând.
          </p>
        </div>

        <div className="grid gap-7 md:grid-cols-3">
          {PLANS.map((plan) => {
            const active = selected === plan.name;
            return (
              <div
                key={plan.name}
                onClick={() => setSelected(plan.name)}
                className="relative cursor-pointer rounded-2xl border bg-[#0f1520] p-8 transition-all duration-300 hover:-translate-y-1"
                style={{
                  borderColor: active ? plan.color : "rgba(255,255,255,0.1)",
                  boxShadow: active ? `0 0 40px ${plan.color}33` : "none",
                }}
              >
                {plan.popular && (
                  <div
                    className="absolute -top-4 left-1/2 -translate-x-1/2 rounded-full px-5 py-1 text-xs font-bold text-black"
                    style={{ background: plan.color }}
                  >
                    CEL MAI POPULAR
                  </div>
                )}

                {currentPlan === plan.name && (
                  <div className="absolute right-4 top-4 rounded-full border border-white/20 px-3 py-1 text-xs text-gray-300">
                    Plan curent
                  </div>
                )}

                <div
                  className="mb-5 flex h-12 w-12 items-center justify-center rounded-xl"
                  style={{ background: `${plan.color}22`, color: plan.color }}
                >
                  <Icon name={plan.icon} size={24} />
                </div>

                <h2 className="mb-1 text-xl font-bold">{plan.name}</h2>
                <p className="mb-5 text-sm text-gray-400">{plan.tagline}</p>

                <div className="mb-6 flex items-end gap-1">
                  <span className="text-5xl font-bold">${plan.price}</span>
                  <span className="mb-2 text-gray-400">/ lună</span>
                </div>

                <div className="mb-6 space-y-3 rounded-xl bg-white/5 p-4 text-sm">
                  <div className="flex items-center gap-3">
                    <span style={{ color: plan.color }}>
                      <Icon name="coin" size={18} />
                    </span>
                    <span>
                      <b>{plan.credits}</b> credite
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <span style={{ color: plan.color }}>
                      <Icon name="clock" size={18} />
                    </span>
                    <span>Reîncărcare la {formatHours(plan.cooldownHours)}</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {plan.features.map((feature) => (
                    <div key={feature} className="flex items-center gap-3 text-sm">
                      <span style={{ color: plan.color }}>
                        <Icon name="check" size={16} />
                      </span>
                      <span>{feature}</span>
                    </div>
                  ))}
                </div>

                <div className="mt-8 text-center text-sm font-semibold">
                  {active ? (
                    <span style={{ color: plan.color }}>✓ Selectat</span>
                  ) : (
                    <span className="text-gray-500">Selectează planul</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-14 flex justify-center">
          <button
            onClick={() => onContinue(selected)}
            className="rounded-xl bg-blue-600 px-16 py-4 text-lg font-bold transition hover:bg-blue-500"
          >
            {buttonLabel} →
          </button>
        </div>

        <p className="mt-6 text-center text-xs text-gray-600">
          Prețurile sunt demonstrative. Nu se procesează nicio plată.
        </p>
      </div>
    </div>
  );
}
