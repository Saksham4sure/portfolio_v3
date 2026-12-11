export default function Footer() {
  return (
    <footer className="border-t border-[#33302F] bg-[#101010] px-6 py-8 sm:px-10 md:px-12">
      <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-3 text-xs font-normal text-[#77716E] sm:flex-row">
        <p className="font-mono text-[11px] tracking-[0.04em]">
          SAKSHAM&reg; {new Date().getFullYear()} &mdash; All Rights Reserved.
        </p>
        <p className="font-mono text-[11px] tracking-[0.04em]">
          Independent Developer &bull; Full-Stack &amp; Motion
        </p>
      </div>
    </footer>
  );
}
