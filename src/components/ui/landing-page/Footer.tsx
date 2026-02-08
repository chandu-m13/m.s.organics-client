export default function Footer({ onNav }: any) {
    return (
      <footer className="bg-green-800 text-white mt-12">
        <div className="container mx-auto px-6 py-10 grid md:grid-cols-3 gap-6">
          <div>
            <div className="font-serif text-xl font-bold">M.S Organics</div>
            <p className="text-sm mt-2">Turning waste into nature's gold.</p>
          </div>
  
          <div>
            <h4 className="font-semibold">Navigate</h4>
            <div className="flex flex-col mt-2 space-y-1">
              <a onClick={() => onNav("home")} className="cursor-pointer text-sm">Home</a>
              <a onClick={() => onNav("products")} className="cursor-pointer text-sm">Products</a>
              <a onClick={() => onNav("contact")} className="cursor-pointer text-sm">Contact</a>
            </div>
          </div>
  
          <div>
            <h4 className="font-semibold">Contact</h4>
            <div className="text-sm mt-2">hello@msorganics.com</div>
            <div className="text-sm">+91 98765 43210</div>
          </div>
        </div>
  
        <div className="text-center text-xs py-4 bg-green-900/60">© {new Date().getFullYear()} M.S Organics — All rights reserved</div>
      </footer>
    );
  }