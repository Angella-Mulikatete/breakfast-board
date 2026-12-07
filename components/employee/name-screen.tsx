"use client";

import { useState } from "react";
import { ArrowRight, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { formatShortDate, greeting } from "@/lib/dates";
import { Eyebrow, Headline, Shell } from "./shell";
import { FLOW, Steps } from "./steps";

/** Step 1: who's ordering. */

export function NameScreen({ today, onSave }: { today: string; onSave: (name: string, remember: boolean) => void }) {
  const [value, setValue] = useState("");
  const [remember, setRemember] = useState(true);
  const trimmed = value.trim().replace(/\s+/g, " ");

  return (
    <Shell
      step={1}
      topRight={formatShortDate(today)}
      panel={
        <>
          <Headline>
            {greeting()}.
            <br />
            What are you having?
          </Headline>
          <p className="mt-3 max-w-sm text-sm text-white/90 sm:text-base lg:mt-5 lg:text-lg">
            Tell Emma what you want and how much cash you handed over. We&apos;ll work out your change.
          </p>
        </>
      }
      steps={<Steps steps={FLOW} current={0} />}
    >
      <form
        className="mx-auto w-full max-w-md"
        onSubmit={(e) => {
          e.preventDefault();
          if (trimmed) onSave(trimmed, remember);
        }}
      >
        <Eyebrow>Step 1 of 3</Eyebrow>
        <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">What&apos;s your name?</h2>
        <p className="mt-1 text-sm text-muted-foreground">So Emma knows whose order is whose.</p>

        <Label htmlFor="name" className="mt-6 block">
          Name
        </Label>
        <Input
          id="name"
          autoFocus
          autoComplete="name"
          placeholder="e.g. Jane"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          className="mt-2 h-12"
        />
        <label className="mt-4 flex w-fit cursor-pointer items-center gap-2.5 text-sm text-muted-foreground">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
            className="size-5 cursor-pointer accent-primary"
          />
          Remember me on this device
        </label>
        <Button
          type="submit"
          size="lg"
          disabled={!trimmed}
          className="mt-6 w-full disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100 disabled:shadow-none"
        >
          Continue <ArrowRight />
        </Button>
        <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
          <Lock className="size-3.5 shrink-0" aria-hidden /> No account needed. Your name stays on this device.
        </p>
      </form>
    </Shell>
  );
}
