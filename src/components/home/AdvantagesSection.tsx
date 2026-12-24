import { Locale } from "@/lib/i18n/config";
import { HomeMessages } from "@/lib/i18n/messages";
import { CircleSpeedLines, HandshakeIcon, Settings, ShieldCheck } from "lucide-react";
import { Fragment } from "react/jsx-runtime";
import { Container } from "../ui";

type Props = {
  locale: Locale;
  copy: HomeMessages["advantages"];
};

const icons = [
  <ShieldCheck size={36} />,
  <Settings size={36} />,
  <HandshakeIcon size={36} />,
  <CircleSpeedLines size={36} />,
];

export function HeroAdvantages({ locale, copy }: Props) {
  return (
    <section aria-label="Advantages" className="bg-surface-muted pt-10">
      <Container>
        <div className="grid gap-4 lg:gap-0 grid-cols-2 lg:grid-cols-4 lg:border lg:border-navy-900 xl:grid-cols-[repeat(7,minmax(0,auto))] w-fit mx-auto xl:bg-white xl:py-4">
          {copy.map((advantage, index) => (
            <Fragment key={advantage}>
              <div className="flex flex-col items-center bg-white p-6 text-center gap-5 max-lg:border border-navy-900 xl:flex-row">
                <span>{icons[index]}</span>
                <p className="text-sm font-medium leading-6">{advantage}</p>
              </div>
              {index < copy.length - 1 ? (
                <span className="hidden xl:block bg-accent-foreground w-px h-full"></span>
              ) : null}
            </Fragment>
          ))}
        </div>
      </Container>
    </section>
  );
}
