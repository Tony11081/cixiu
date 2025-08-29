import { Metadata } from "next";
import EmbroideryConverter from "@/components/embroidery/converter";
import { getTranslations } from "next-intl/server";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "embroidery" });

  return {
    title: t("converter.title"),
    description: t("converter.description"),
    keywords: "embroidery, digitizing, DST, PES, EXP, JEF, AI conversion",
  };
}

export default function ConvertPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      <EmbroideryConverter />
    </div>
  );
}