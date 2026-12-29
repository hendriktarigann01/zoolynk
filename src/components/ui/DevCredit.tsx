/**
 * Purpose: Subtle developer attribution linking to HTSolution for collaboration inquiries.
 * Caller: HomeClient, ParentClient.
 * Dependencies: react
 * Main Exports: DevCredit
 * Side Effects: none.
 */

interface DevCreditProps {
  variant?: "footer" | "card";
}

const DEV_URL = "https://www.htsolution.my.id/";

export function DevCredit({ variant = "footer" }: DevCreditProps) {
  if (variant === "card") {
    return (
      <section className="mt-6 rounded-3xl border-2 border-ink/20 bg-foam p-4 text-center">
        <p className="type-caption text-deep/75">
          Dev by{" "}
          <a
            href={DEV_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-extrabold text-sea underline decoration-sea/40 underline-offset-2 hover:text-ink"
          >
            HTSolution
          </a>
        </p>
        <p className="mt-1 text-xs font-medium text-deep/70">
          Tertarik kerja sama atau mengembangkan proyek serupa? Kunjungi{" "}
          <a
            href={DEV_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="font-bold text-ink underline underline-offset-2 hover:text-sea"
          >
            htsolution.my.id
          </a>
        </p>
      </section>
    );
  }

  return (
    <footer className="pt-1 text-center text-xs font-medium text-deep/65">
      Dev by{" "}
      <a
        href={DEV_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="font-bold text-deep/85 underline decoration-deep/30 underline-offset-2 hover:text-sea"
      >
        HTSolution
      </a>
    </footer>
  );
}
