export function CafeLogo({
  variant = 'light',
  className = 'h-9 w-9 sm:h-10 sm:w-10',
}: {
  variant?: 'light' | 'dark';
  className?: string;
}) {
  const isDarkSurface = variant === 'dark';

  return (
    <span
      aria-hidden="true"
      className={`inline-flex shrink-0 items-center justify-center rounded-xl transition-transform duration-200 ${
        isDarkSurface
          ? 'border border-[#FFFFFF]/15 bg-[#28201B] text-[#FAF7F2]'
          : 'bg-[#1E1611] text-[#FAF7F2] shadow-xs'
      } ${className}`}
    >
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="h-6 w-6 sm:h-7 sm:w-7"
      >
        {/* Warm Steam Curls */}
        <path
          d="M15.5 11.5C15.5 9.8 17 9.2 17 7.5"
          stroke="#F07447"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M21 11C21 9 22.8 8.4 22.8 6.5"
          stroke="#F07447"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Artisanal Espresso Cup Body */}
        <path
          d="M9.5 15.5H26.5V22.5C26.5 26.9183 22.9183 30.5 18.5 30.5H17.5C13.0817 30.5 9.5 26.9183 9.5 22.5V15.5Z"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Cup Handle */}
        <path
          d="M26.5 17.5H28.8C30.8435 17.5 32.5 19.1565 32.5 21.2C32.5 23.2435 30.8435 24.9 28.8 24.9H26.2"
          stroke="currentColor"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Coffee Bean / Crema Accent inside Cup */}
        <path
          d="M14.5 21.5C16.2 20.3 19.8 20.3 21.5 21.5"
          stroke="#F07447"
          strokeWidth="2"
          strokeLinecap="round"
        />
        {/* Saucer Hairline */}
        <path
          d="M11 33.5H25"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          opacity="0.7"
        />
      </svg>
    </span>
  );
}
