export default function FAQ() {
    const faqs = [
      { q: "How do I use vermicompost?", a: "Mix 10-20% by volume into potting mix or top-dress beds monthly." },
      { q: "Do you deliver nationwide?", a: "Yes — we ship across India. Delivery times vary by location." },
      { q: "Is COD available?", a: "Yes, Cash on Delivery is available for most pincodes." },
    ];
  
    return (
      <div className="bg-white rounded-2xl shadow p-8">
        <h3 className="text-2xl font-semibold mb-4">Frequently Asked Questions</h3>
        <div className="space-y-4">
          {faqs.map((f, i) => (
            <details key={i} className="p-4 rounded-lg border">
              <summary className="font-medium cursor-pointer">{f.q}</summary>
              <p className="mt-2 text-gray-600">{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    );
  }