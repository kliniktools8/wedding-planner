import Image from "next/image";

type BrandLogoProps = {
  inline?: boolean;
};

export default function BrandLogo({ inline = false }: BrandLogoProps) {
  if (inline) {
    return (
      <div className="flex items-center gap-2.5">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl">
          <Image
            src="/logo-wp-gelap-512.png"
            alt="Wedding Planner Logo"
            width={40}
            height={40}
            className="h-full w-full object-contain"
            priority
          />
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
      <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-2xl">
        <Image
          src="/logo-wp-gelap-512.png"
          alt="Wedding Planner Logo"
          width={64}
          height={64}
          className="h-full w-full object-contain"
          priority
        />
      </div>

      <div className="mt-3">
        <p className="font-serif text-lg font-bold tracking-tight text-foreground">
          Wedding Planner
        </p>
        <p className="text-xs font-medium text-accent-sage">
          by KlinikTools
        </p>
      </div>
    </div>
  );
}