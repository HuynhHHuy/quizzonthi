import { GraduationCap, Home, Moon, Sun } from 'lucide-react';

interface NavbarProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onGoHome: () => void;
  showHomeButton?: boolean;
}

export function Navbar({ theme, onToggleTheme, onGoHome, showHomeButton }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/95 backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-3.5 sm:h-16 sm:px-6">
        <button
          onClick={onGoHome}
          className="group flex min-w-0 items-center gap-2.5 text-left active:opacity-80 focus:outline-none sm:gap-3"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-700 to-blue-500 text-white shadow-sm shadow-blue-500/30 sm:h-10 sm:w-10">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="truncate text-sm font-extrabold tracking-tight text-blue-900 dark:text-white sm:text-base">
                THPT CÁI BÈ
              </span>
              <span className="shrink-0 rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-900/50 dark:text-amber-300 sm:text-[11px]">
                Khối 10
              </span>
            </div>
            <p className="truncate text-[11px] text-slate-500 dark:text-slate-400 sm:text-xs">
              Ôn thi cuối kì trực tuyến
            </p>
          </div>
        </button>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          {showHomeButton && (
            <button
              onClick={onGoHome}
              aria-label="Về trang chọn môn"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-700 transition active:scale-95 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700 sm:text-sm"
            >
              <Home className="h-4 w-4" />
              <span className="hidden sm:inline">Chọn môn</span>
            </button>
          )}

          <button
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối'}
            title={theme === 'dark' ? 'Chế độ sáng' : 'Chế độ tối'}
            className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition active:scale-95 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-amber-300 dark:hover:bg-slate-700"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
