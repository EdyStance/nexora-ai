import { useState } from "react";

interface PlansPageProps {
  onContinue: (plan: string) => void;
}

const plans = [
  {
    name: "STARTER",
    price: "0",
    description: "Perfect for getting started.",
    features: [
      "Basic AI chat",
      "Limited messages",
      "Standard response speed",
      "Basic AI features",
    ],
  },
  {
    name: "PRO",
    price: "10",
    description: "For people who want more.",
    features: [
      "Everything in Starter",
      "More AI messages",
      "Faster responses",
      "Advanced AI features",
    ],
  },
  {
    name: "ULTIMATE",
    price: "20",
    description: "The ultimate AI experience.",
    features: [
      "Everything in Pro",
      "Higher usage limits",
      "Priority responses",
      "All available AI features",
    ],
    popular: true,
  },
];

export default function PlansPage({ onContinue }: PlansPageProps) {
  const [selected, setSelected] = useState("STARTER");

  return (
    <div className="min-h-screen bg-[#080b12] text-white px-6 py-16">
      <div className="max-w-6xl mx-auto">

        <div className="text-center mb-14">
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Choose your <span className="text-blue-500">plan.</span>
          </h1>

          <p className="text-gray-400">
            Select the perfect plan for your AI journey.
          </p>
        </div>

        <div className="grid md:grid-cols-3 gap-7">

          {plans.map((plan) => (
            <div
              key={plan.name}
              onClick={() => setSelected(plan.name)}
              className={`relative cursor-pointer rounded-2xl p-8 border transition-all duration-300 ${
                selected === plan.name
                  ? "border-blue-500 bg-[#111c31] scale-[1.02]"
                  : "border-white/10 bg-[#101620] hover:border-blue-400"
              }`}
            >
              {plan.popular && (
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-blue-600 px-5 py-1 rounded-full text-sm font-bold">
                  MOST POPULAR
                </div>
              )}

              <h2 className="text-xl font-bold mb-3">
                {plan.name}
              </h2>

              <div className="flex items-end gap-1 mb-4">
                <span className="text-5xl font-bold">
                  ${plan.price}
                </span>
                <span className="text-gray-400 mb-2">
                  / month
                </span>
              </div>

              <p className="text-gray-400 text-sm mb-8">
                {plan.description}
              </p>

              <div className="space-y-4">
                {plan.features.map((feature) => (
                  <div
                    key={feature}
                    className="flex gap-3 text-sm"
                  >
                    <span className="text-blue-400">✓</span>
                    <span>{feature}</span>
                  </div>
                ))}
              </div>

              <div className="mt-8 text-center">
                {selected === plan.name ? (
                  <span className="text-blue-400 font-semibold">
                    ✓ Selected
                  </span>
                ) : (
                  <span className="text-gray-500">
                    Select plan
                  </span>
                )}
              </div>

            </div>
          ))}

        </div>

        <div className="flex justify-center mt-14">
          <button
            onClick={() => onContinue(selected)}
            className="bg-blue-600 hover:bg-blue-500 transition px-16 py-4 rounded-xl font-bold text-lg"
          >
            CONTINUE →
          </button>
        </div>

        <p className="text-center text-gray-600 text-xs mt-6">
          Plan prices are displayed for demonstration. No payment is processed.
        </p>

      </div>
    </div>
  );
}
