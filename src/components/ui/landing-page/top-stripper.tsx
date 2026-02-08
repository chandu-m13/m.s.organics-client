import { Truck, Phone } from "lucide-react";


export default function TopStrip() {
    return (
      <div className="bg-blue-800 text-white text-sm py-2">
        <div className="container mx-auto px-6 flex items-center justify-between">
          <div>🚚 Free Delivery on Orders Above ₹500 &nbsp; | &nbsp; 💰 COD Available</div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2"> <Truck size={16} /> Nationwide</div>
            <div className="flex items-center gap-2"> <Phone size={16} /> +91 98765 43210</div>
          </div>
        </div>
      </div>
    );
  }