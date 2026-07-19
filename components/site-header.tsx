"use client";

import { ArrowUpRightIcon, ListIcon } from "@phosphor-icons/react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import { primaryNavigation, siteMeta, utilityNavigation } from "../content/site";

const navigation = [...primaryNavigation, ...utilityNavigation];

export function SiteHeader() {
  function focusMainContent() {
    document.getElementById("main-content")?.focus();
  }

  return (
    <header className="site-header">
      <a className="skip-link" href="#main-content" onClick={focusMainContent}>
        Skip to content
      </a>
      <div className="site-shell site-header__inner">
        <Link className="brand" href="/" aria-label={`${siteMeta.name} home`}>
          <span className="brand-mark" aria-hidden="true">
            <span className="brand-orbit" />
            Ⅱ
          </span>
          <span>{siteMeta.name}</span>
        </Link>

        <nav className="desktop-nav" aria-label="Primary">
          {primaryNavigation.map((item) => (
            <Link key={item.href} href={item.href}>
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="header-actions">
          <nav className="utility-nav" aria-label="Utility">
            {utilityNavigation.map((item) => (
              <Link key={item.href} href={item.href}>
                {item.label}
              </Link>
            ))}
          </nav>
          <Link className="header-cta" href="/contact">
            Start a conversation
          </Link>
        </div>

        <Sheet>
          <SheetTrigger
            render={
              <Button
                className="mobile-nav-trigger"
                variant="ghost"
                size="icon-lg"
                aria-label="Open navigation"
              />
            }
          >
            <ListIcon aria-hidden="true" />
          </SheetTrigger>
          <SheetContent side="right" aria-label="Site navigation">
            <SheetHeader>
              <SheetTitle>Site navigation</SheetTitle>
              <SheetDescription>Choose where you want to begin.</SheetDescription>
            </SheetHeader>
            <nav className="mobile-sheet__nav" aria-label="Mobile">
              {navigation.map((item, index) => (
                <SheetClose
                  key={item.href}
                  nativeButton={false}
                  render={<Link href={item.href} role="link" />}
                >
                  <span>{item.label}</span>
                  <span className="rule-index" aria-hidden="true">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </SheetClose>
              ))}
            </nav>
            <SheetClose
              nativeButton={false}
              render={
                <Link
                  className={cn(
                    buttonVariants({ variant: "default", size: "lg" }),
                    "mobile-sheet__action",
                  )}
                  href="/contact"
                  role="link"
                />
              }
            >
              Start a conversation
              <ArrowUpRightIcon aria-hidden="true" />
            </SheetClose>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}
