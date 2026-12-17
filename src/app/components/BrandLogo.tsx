type BrandLogoProps = {
  inline?: boolean;
};

export default function BrandLogo({ inline = false }: BrandLogoProps) {
  if (inline) {
    return (
      <div className="flex items-center gap-2.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#1F4D43] shadow-xs dark:border dark:border-border dark:bg-surface-muted">
          <svg
            viewBox="0 0 48 48"
            className="h-7 w-7"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="Wedding Planner Logo"
          >
            <path
              d="M27.5 6.5L29 10.2L32.7 11.7L29 13.2L27.5 16.9L26 13.2L22.3 11.7L26 10.2L27.5 6.5Z"
              fill="#B08435"
            />
            <path
              d="M9 19.5C11.2 19.5 12.6 21 13.5 23.2L17.4 33.4L22.4 22.8L27.4 33.4C27.4 33.4 24.5 23 28.5 19.5C32.5 16 39 17.5 39 23.2C39 28.5 33.8 31.8 29.2 30.2"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <path
              d="M22.4 22.8L29.8 37"
              stroke="#FFFFFF"
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          </svg>
        </div>
        <div>
          <p className="font-serif text-sm font-bold tracking-tight text-foreground">
            Wedding Planner
          </p>
          <p className="text-[10px] font-medium text-accent-sage">
            by KlinikTools
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center text-center">
      <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-[#1F4D43] shadow-sm dark:border dark:border-border dark:bg-surface-muted">
        <svg
          viewBox="0 0 48 48"
          className="h-12 w-12"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-label="Wedding Planner Logo"
        >
          {/* 4-point Gold Star */}
          <path
            d="M27.5 6.5L29 10.2L32.7 11.7L29 13.2L27.5 16.9L26 13.2L22.3 11.7L26 10.2L27.5 6.5Z"
            fill="#B08435"
          />
          {/* Intertwined W & P Monogram */}
          <path
            d="M9 19.5C11.2 19.5 12.6 21 13.5 23.2L17.4 33.4L22.4 22.8L27.4 33.4C27.4 33.4 24.5 23 28.5 19.5C32.5 16 39 17.5 39 23.2C39 28.5 33.8 31.8 29.2 30.2"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M22.4 22.8L29.8 37"
            stroke="#FFFFFF"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
        </svg>
      </div>

      <div className="mt-3">
        <p className="font-serif text-lg font-bold tracking-tight text-foreground">
          Wedding Planner
        </p>
        <p className="text-xs font-medium text-accent-sage">by KlinikTools</p>
      </div>
    </div>
  );
}
