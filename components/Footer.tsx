import Link from "next/link";

export default function Footer() {
  return (
    <footer className="bg-chad-black mt-auto pt-20 pb-10 border-t border-chad-border/20">
      <div className="max-w-7xl mx-auto px-6">
        <div className="flex flex-col md:flex-row justify-between items-start gap-12 md:gap-4 mb-20">
          
          {/* Brand */}
          <div className="flex flex-col gap-4">
            <div className="text-4xl font-black text-white tracking-tighter">
              chad<span className="text-white opacity-80 font-semibold">wallet</span>
            </div>
            <p className="text-white/80 text-lg">
              where traders become legends.
            </p>
            <p className="text-chad-muted text-sm mt-12 md:mt-24">
              © 2026 ChadWallet Inc.
            </p>
          </div>

          {/* Links */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-12 md:gap-24">
            
            {/* About */}
            <div className="flex flex-col gap-4">
              <h4 className="text-chad-muted text-xs font-semibold tracking-widest uppercase mb-1">About</h4>
              <Link href="#" className="text-white text-sm hover:text-chad-green transition-colors font-medium">Blog</Link>
              <Link href="#" className="text-white text-sm hover:text-chad-green transition-colors font-medium">FAQ</Link>
              <Link href="#" className="text-white text-sm hover:text-chad-green transition-colors font-medium">Affiliates</Link>
              <Link href="#" className="text-white text-sm hover:text-chad-green transition-colors font-medium">Careers</Link>
            </div>

            {/* Social */}
            <div className="flex flex-col gap-4">
              <h4 className="text-chad-muted text-xs font-semibold tracking-widest uppercase mb-1">Social</h4>
              <Link href="#" className="text-white text-sm hover:text-chad-green transition-colors font-medium">Discord</Link>
              <Link href="#" className="text-white text-sm hover:text-chad-green transition-colors font-medium">X/Twitter</Link>
              <Link href="#" className="text-white text-sm hover:text-chad-green transition-colors font-medium">Instagram</Link>
              <Link href="#" className="text-white text-sm hover:text-chad-green transition-colors font-medium">Youtube</Link>
              <Link href="#" className="text-white text-sm hover:text-chad-green transition-colors font-medium">LinkedIn</Link>
            </div>

            {/* Legal */}
            <div className="flex flex-col gap-4">
              <h4 className="text-chad-muted text-xs font-semibold tracking-widest uppercase mb-1">Legal</h4>
              <Link href="#" className="text-white text-sm hover:text-chad-green transition-colors font-medium">Privacy Policy</Link>
              <Link href="#" className="text-white text-sm hover:text-chad-green transition-colors font-medium">Terms of Service</Link>
            </div>

          </div>
        </div>
      </div>
    </footer>
  );
}
