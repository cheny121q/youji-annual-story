import { AppShowcase } from "@/components/app-showcase";
import { Faq } from "@/components/faq";
import { Features } from "@/components/features";
import { FinalCta } from "@/components/final-cta";
import { Footer } from "@/components/footer";
import { Gallery } from "@/components/gallery";
import { Hero } from "@/components/hero";
import { Integrations } from "@/components/integrations";
import { Nav } from "@/components/nav/nav";
import { CreationWorkbench } from "@/components/creation-workbench";

export default function HomePage() { return <><span id="top" className="sr-only"/><Nav/><main id="main-content" className="flex-1 overflow-x-clip"><Hero/><AppShowcase/><Gallery/><Features/><Integrations/><CreationWorkbench/><Faq/><FinalCta/></main><Footer/></>; }
