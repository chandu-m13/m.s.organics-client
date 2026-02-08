export default function Certifications() {
    return (
      <div className="bg-white rounded-2xl shadow p-8">
        <h3 className="text-2xl font-semibold mb-4">Certifications & Trust</h3>
        <div className="flex gap-6 flex-wrap">
          <div className="flex items-center gap-3 p-3 rounded-lg border">
            <img src="https://via.placeholder.com/64" alt="cert" />
            <div>
              <div className="font-semibold">Certified Organic</div>
              <div className="text-sm text-gray-600">Genuine organic certification</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg border">
            <img src="https://via.placeholder.com/64" alt="cert" />
            <div>
              <div className="font-semibold">Eco Friendly</div>
              <div className="text-sm text-gray-600">Sustainable production</div>
            </div>
          </div>
          <div className="flex items-center gap-3 p-3 rounded-lg border">
            <img src="https://via.placeholder.com/64" alt="cert" />
            <div>
              <div className="font-semibold">Premium Quality</div>
              <div className="text-sm text-gray-600">Lab tested</div>
            </div>
          </div>
        </div>
      </div>
    );
  }