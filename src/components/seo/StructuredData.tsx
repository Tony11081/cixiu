import Head from 'next/head';

interface Organization {
  "@type": "Organization";
  name: string;
  url?: string;
  logo?: string;
}

interface SoftwareApplicationData {
  "@context": "https://schema.org";
  "@type": "SoftwareApplication" | ["SoftwareApplication", "WebApplication"];
  name: string;
  description?: string;
  applicationCategory: string;
  operatingSystem: string;
  offers: {
    "@type": "Offer";
    price: string;
    priceCurrency: string;
  };
  url: string;
  image?: string;
  publisher: Organization;
}

interface HowToStep {
  "@type": "HowToStep";
  name: string;
  text: string;
  image?: string;
}

interface HowToData {
  "@context": "https://schema.org";
  "@type": "HowTo";
  name: string;
  description?: string;
  totalTime?: string;
  step: HowToStep[];
  image?: string;
}

interface FAQItem {
  "@type": "Question";
  name: string;
  acceptedAnswer: {
    "@type": "Answer";
    text: string;
  };
}

interface FAQData {
  "@context": "https://schema.org";
  "@type": "FAQPage";
  mainEntity: FAQItem[];
}

interface BreadcrumbItem {
  "@type": "ListItem";
  position: number;
  name: string;
  item: string;
}

interface BreadcrumbData {
  "@context": "https://schema.org";
  "@type": "BreadcrumbList";
  itemListElement: BreadcrumbItem[];
}

interface ImageObjectData {
  "@context": "https://schema.org";
  "@type": "ImageObject";
  contentUrl: string;
  name: string;
  description?: string;
  width?: number;
  height?: number;
}

interface StructuredDataProps {
  data: SoftwareApplicationData | HowToData | FAQData | BreadcrumbData | ImageObjectData;
}

export default function StructuredData({ data }: StructuredDataProps) {
  return (
    <Head>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(data, null, 2)
        }}
      />
    </Head>
  );
}

// Utility functions for creating structured data
export const createSoftwareApplicationData = (props: {
  name: string;
  description?: string;
  url: string;
  image?: string;
  isWebApp?: boolean;
}): SoftwareApplicationData => ({
  "@context": "https://schema.org",
  "@type": props.isWebApp ? ["SoftwareApplication", "WebApplication"] : "SoftwareApplication",
  name: props.name,
  description: props.description,
  applicationCategory: "Multimedia",
  operatingSystem: "Web",
  offers: {
    "@type": "Offer",
    price: "0",
    priceCurrency: "USD"
  },
  url: props.url,
  image: props.image,
  publisher: {
    "@type": "Organization",
    name: "StitchFlow",
    url: "https://stitchflow.com"
  }
});

export const createHowToData = (props: {
  name: string;
  description?: string;
  steps: Array<{ name: string; text: string; image?: string }>;
  totalTime?: string;
  image?: string;
}): HowToData => ({
  "@context": "https://schema.org",
  "@type": "HowTo",
  name: props.name,
  description: props.description,
  totalTime: props.totalTime,
  step: props.steps.map(step => ({
    "@type": "HowToStep" as const,
    name: step.name,
    text: step.text,
    image: step.image
  })),
  image: props.image
});

export const createFAQData = (faqs: Array<{ question: string; answer: string }>): FAQData => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: faqs.map(faq => ({
    "@type": "Question" as const,
    name: faq.question,
    acceptedAnswer: {
      "@type": "Answer" as const,
      text: faq.answer
    }
  }))
});

export const createBreadcrumbData = (items: Array<{ name: string; url: string }>): BreadcrumbData => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem" as const,
    position: index + 1,
    name: item.name,
    item: item.url
  }))
});