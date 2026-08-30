import Image from "next/image";

/** Logo de l'application (public/QCMIcon.png), egalement utilise comme favicon. */
export function Logo({ size = 36 }: { size?: number }) {
  return (
    <Image
      src="/QCMIcon.png"
      alt="QCM Studio"
      width={size}
      height={size}
      priority
      className="shrink-0"
    />
  );
}
