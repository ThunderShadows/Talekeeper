"use client";

import Link from "next/link";
import { backTo } from "@/lib/return-page";
import { Icon } from "./ui-icon";
import { useLanguage } from "./use-language";

/** A way back that says where it goes. */
export function BackLink({ href }: { href: string }) {
  const { t } = useLanguage();
  // On the home screen a plain link tells the page that the part after # changed.
  const inside = <><Icon name="back" size={21} />{t(backTo(href))}</>;
  return href.startsWith("/#") ? <a className="back-link" href={href} onClick={() => scrollTo(0, 0)}>{inside}</a> : <Link className="back-link" href={href}>{inside}</Link>;
}
