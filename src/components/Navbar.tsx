import { Home, Moon, Sun } from 'lucide-react';

interface NavbarProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onGoHome: () => void;
  showHomeButton?: boolean;
}

export function Navbar({ theme, onToggleTheme, onGoHome, showHomeButton }: NavbarProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-[var(--line)] bg-[var(--paper)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4 sm:h-16 sm:px-6">
        <button
          onClick={onGoHome}
          className="flex min-w-0 items-center gap-2.5 rounded-lg py-1 pr-2 text-left transition active:opacity-80"
        >
          <img
            src="/logo-thpt-caibe.jpg"
            alt="Logo Trường THPT Cái Bè"
            width={36}
            height={36}
            className="h-9 w-9 shrink-0 rounded-full border border-[var(--line)] bg-white object-cover sm:h-10 sm:w-10"
          />
          <span className="truncate text-[15px] font-semibold tracking-tight text-[var(--ink)] sm:text-base">
            THPT Cái Bè
          </span>
        </button>

        <div className="flex shrink-0 items-center gap-2">
          {showHomeButton && (
            <button
              onClick={onGoHome}
              aria-label="Về danh sách môn học"
              className="inline-flex h-11 items-center gap-1.5 rounded-lg border border-[var(--line)] bg-[var(--sheet)] px-3 text-sm font-medium text-[var(--ink)] transition active:scale-95 hover:bg-[var(--sheet-subtle)] sm:h-10"
            >
              <Home className="h-4 w-4 text-[var(--ink-muted)]" />
              <span className="hidden sm:inline">Chọn môn</span>
            </button>
          )}

          <button
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Chuyển sang giao diện sáng' : 'Chuyển sang giao diện tối'}
            title={theme === 'dark' ? 'Giao diện sáng' : 'Giao diện tối'}
            className="flex h-11 w-11 items-center justify-center rounded-lg border border-[var(--line)] bg-[var(--sheet)] text-[var(--ink-muted)] transition active:scale-95 hover:bg-[var(--sheet-subtle)] hover:text-[var(--ink)] sm:h-10 sm:w-10"
          >
            {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}
