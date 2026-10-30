interface ProductSpecificationsProps {
  title?: string;
  specs?: string[];
}

const DEFAULT_SPECS = [
  "Apple-designed dynamic driver provides high-fidelity audio",
  "Active Noise Cancellation with Transparency mode",
  "Computational audio with Apple H1 headphone chip",
  "Designed with a knit-mesh canopy and memory foam ear cushions for an exceptional fit",
];

export function ProductSpecifications({
  title = "Apple AirPods Max Wireless Headphones Full Specifications",
  specs = DEFAULT_SPECS,
}: ProductSpecificationsProps) {
  return (
    <section className="mt-16 pt-10 border-t border-gray-200">
      <h2 className="text-xl md:text-2xl font-extrabold text-gray-900 mb-6">
        {title}
      </h2>
      <ul className="text-sm text-gray-600 space-y-2">
        {specs.map((item, index) => (
          <li key={index} className="flex items-start gap-2">
            <span>•</span>
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
