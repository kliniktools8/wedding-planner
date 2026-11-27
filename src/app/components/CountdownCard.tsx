type CountdownCardProps = {
  totalDays: number;
};

export default function CountdownCard({ totalDays }: CountdownCardProps) {
  const months = Math.floor(totalDays / 30);
  const remainingAfterMonths = totalDays % 30;
  const weeks = Math.floor(remainingAfterMonths / 7);
  const days = remainingAfterMonths % 7;

  const pad = (value: number) => String(value).padStart(2, "0");

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F3D2E] via-[#1B513E] to-[#3B6B54] p-7 text-[#FAF9F6] shadow-sm md:p-9">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#D4AF37]/15 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-12 -left-10 h-36 w-36 rounded-full bg-[#E8EFE6]/15 blur-2xl" />

      <div className="relative flex flex-col items-center text-center">
        <p className="text-4xl font-bold tracking-tight md:text-5xl">
          {totalDays} Hari
        </p>
        <p className="mt-2 text-sm text-[#E8EFE6]/90">
          menuju hari bahagia Anda.
        </p>

        <div className="mt-7 grid w-full max-w-md grid-cols-3 gap-3 sm:gap-4">
          <div className="rounded-2xl border border-[#E8EFE6]/20 bg-white/10 px-3 py-4 backdrop-blur-sm">
            <p className="text-2xl font-bold tracking-wide md:text-3xl">
              {pad(months)}
            </p>
            <p className="mt-1 text-[10px] font-semibold tracking-[0.18em] text-[#D4AF37]">
              BULAN
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8EFE6]/20 bg-white/10 px-3 py-4 backdrop-blur-sm">
            <p className="text-2xl font-bold tracking-wide md:text-3xl">
              {pad(weeks)}
            </p>
            <p className="mt-1 text-[10px] font-semibold tracking-[0.18em] text-[#D4AF37]">
              MINGGU
            </p>
          </div>

          <div className="rounded-2xl border border-[#E8EFE6]/20 bg-white/10 px-3 py-4 backdrop-blur-sm">
            <p className="text-2xl font-bold tracking-wide md:text-3xl">
              {pad(days)}
            </p>
            <p className="mt-1 text-[10px] font-semibold tracking-[0.18em] text-[#D4AF37]">
              HARI
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
