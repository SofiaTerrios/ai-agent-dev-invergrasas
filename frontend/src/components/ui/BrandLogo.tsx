import Image from "next/image";

// Logo sin fondo; la sombra suave le da contraste sobre claro y oscuro
export default function BrandLogo({ className = "h-16" }: { className?: string }) {
  return (
    <Image
      src="/logo-invergrasas.png"
      alt="Invergrasas"
      width={429}
      height={329}
      priority
      className={`w-auto drop-shadow-[0_1px_3px_rgba(0,0,0,0.35)] ${className}`}
    />
  );
}
