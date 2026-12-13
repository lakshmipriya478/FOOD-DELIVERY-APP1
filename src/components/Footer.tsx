import type { AppView } from './Navbar';

interface FooterProps {
  onNavigate: (view: AppView) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="border-t border-stone-200 bg-white mt-16">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-6 text-xs text-[#6B6661] sm:flex-row sm:px-6">
        <button
          type="button"
          onClick={() => onNavigate('home')}
          className="font-display text-sm font-bold text-[#171614] hover:text-[#E84A27] transition-colors cursor-pointer"
        >
          Food Delivery
        </button>
        <p>© {new Date().getFullYear()} Food Delivery. All rights reserved.</p>
      </div>
    </footer>
  );
}
