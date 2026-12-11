"use client";

// Shared form controls for the site and the free tools: Radix primitives styled in slate and emerald.
import React, { useId } from "react";
import * as RSelect from "@radix-ui/react-select";
import * as RCheckbox from "@radix-ui/react-checkbox";
import * as RSwitch from "@radix-ui/react-switch";
import * as RSlider from "@radix-ui/react-slider";
import * as RRadio from "@radix-ui/react-radio-group";
import * as RTabs from "@radix-ui/react-tabs";
import { Check, ChevronDown, Copy } from "lucide-react";

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(" ");
const ring = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-600 focus-visible:ring-offset-2";
export const fieldClass = "w-full min-h-[46px] rounded-xl border border-slate-300 bg-white px-3.5 text-[15px] text-slate-900 shadow-sm transition-colors hover:border-slate-400 focus:outline-none focus:border-emerald-600 focus:ring-4 focus:ring-emerald-600/15 disabled:opacity-50";

export const Label: React.FC<{ htmlFor?: string; children: React.ReactNode; hint?: string }> = ({ htmlFor, children, hint }) => (
  <label htmlFor={htmlFor} className="mb-1.5 flex items-baseline justify-between gap-2 text-sm font-semibold text-slate-800">
    {children}
    {hint && <span className="text-xs font-normal text-slate-500">{hint}</span>}
  </label>
);

type InputProps = React.InputHTMLAttributes<HTMLInputElement> & { label?: string; hint?: string; suffix?: string };
export const Input = React.forwardRef<HTMLInputElement, InputProps>(({ label, hint, suffix, className, id, ...p }, ref) => {
  const auto = useId();
  const iid = id || auto;
  return (
    <div className={className}>
      {label && <Label htmlFor={iid} hint={hint}>{label}</Label>}
      <div className="relative">
        <input ref={ref} id={iid} className={cx(fieldClass, suffix && "pr-14", p.type === "number" && "[appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none")} inputMode={p.type === "number" ? "decimal" : undefined} {...p} />
        {suffix && <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center text-sm text-slate-500">{suffix}</span>}
      </div>
    </div>
  );
});
Input.displayName = "Input";

export const Textarea = React.forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement> & { label?: string; hint?: string }>(
  ({ label, hint, className, id, ...p }, ref) => {
    const auto = useId();
    const iid = id || auto;
    return (
      <div className={className}>
        {label && <Label htmlFor={iid} hint={hint}>{label}</Label>}
        <textarea ref={ref} id={iid} className={cx(fieldClass, "min-h-[180px] py-3 leading-relaxed resize-y")} {...p} />
      </div>
    );
  },
);
Textarea.displayName = "Textarea";

export function Select<T extends string | number>({ label, value, onChange, options, className }: {
  label?: string; value: T; onChange: (v: T) => void; options: readonly (readonly [T, string])[]; className?: string;
}) {
  const id = useId();
  return (
    <div className={className}>
      {label && <Label htmlFor={id}>{label}</Label>}
      <RSelect.Root value={String(value)} onValueChange={(v) => onChange((typeof value === "number" ? Number(v) : v) as T)}>
        <RSelect.Trigger id={id} className={cx(fieldClass, "flex items-center justify-between gap-2 text-left data-[state=open]:border-emerald-600")}>
          <RSelect.Value />
          <RSelect.Icon><ChevronDown className="h-4 w-4 text-slate-500" /></RSelect.Icon>
        </RSelect.Trigger>
        <RSelect.Portal>
          <RSelect.Content position="popper" sideOffset={6} className="z-[70] max-h-[min(var(--radix-select-content-available-height),360px)] min-w-[var(--radix-select-trigger-width)] overflow-hidden rounded-xl border border-slate-200 bg-white p-1 shadow-xl shadow-slate-900/10">
            <RSelect.Viewport>
              {options.map(([v, l]) => (
                <RSelect.Item key={String(v)} value={String(v)} className="relative flex min-h-[40px] cursor-pointer select-none items-center rounded-lg pl-8 pr-3 text-[15px] text-slate-800 outline-none data-[highlighted]:bg-emerald-50 data-[highlighted]:text-emerald-900 data-[state=checked]:font-semibold">
                  <RSelect.ItemIndicator className="absolute left-2.5"><Check className="h-4 w-4 text-emerald-700" /></RSelect.ItemIndicator>
                  <RSelect.ItemText>{l}</RSelect.ItemText>
                </RSelect.Item>
              ))}
            </RSelect.Viewport>
          </RSelect.Content>
        </RSelect.Portal>
      </RSelect.Root>
    </div>
  );
}

export const Checkbox: React.FC<{ checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode; disabled?: boolean }> = ({ checked, onChange, children, disabled }) => {
  const id = useId();
  return (
    <div className={cx("flex min-h-[36px] items-center gap-2.5", disabled && "opacity-50")}>
      <RCheckbox.Root id={id} checked={checked} disabled={disabled} onCheckedChange={(v) => onChange(v === true)} className={cx("flex h-5 w-5 shrink-0 items-center justify-center rounded-md border border-slate-400 bg-white transition-colors data-[state=checked]:border-emerald-700 data-[state=checked]:bg-emerald-700", ring)}>
        <RCheckbox.Indicator><Check className="h-3.5 w-3.5 text-white" strokeWidth={3} /></RCheckbox.Indicator>
      </RCheckbox.Root>
      <label htmlFor={id} className="cursor-pointer select-none text-sm text-slate-800">{children}</label>
    </div>
  );
};

export const Switch: React.FC<{ checked: boolean; onChange: (v: boolean) => void; children: React.ReactNode }> = ({ checked, onChange, children }) => {
  const id = useId();
  return (
    <div className="flex min-h-[36px] items-center gap-3">
      <RSwitch.Root id={id} checked={checked} onCheckedChange={onChange} className={cx("relative h-6 w-11 shrink-0 rounded-full bg-slate-300 transition-colors data-[state=checked]:bg-emerald-600", ring)}>
        <RSwitch.Thumb className="block h-5 w-5 translate-x-0.5 rounded-full bg-white shadow transition-transform data-[state=checked]:translate-x-[22px]" />
      </RSwitch.Root>
      <label htmlFor={id} className="cursor-pointer select-none text-sm text-slate-800">{children}</label>
    </div>
  );
};

export const Slider: React.FC<{ label: string; value: number; onChange: (v: number) => void; min: number; max: number; step?: number; format?: (v: number) => string }> = ({ label, value, onChange, min, max, step = 1, format }) => (
  <div>
    <div className="mb-2 flex items-baseline justify-between text-sm">
      <span className="font-semibold text-slate-800">{label}</span>
      <span className="font-mono font-bold tabular-nums text-emerald-800">{format ? format(value) : value}</span>
    </div>
    <RSlider.Root value={[value]} onValueChange={([v]) => onChange(v)} min={min} max={max} step={step} aria-label={label} className="relative flex h-6 w-full touch-none select-none items-center">
      <RSlider.Track className="relative h-2 grow rounded-full bg-slate-200">
        <RSlider.Range className="absolute h-full rounded-full bg-emerald-600" />
      </RSlider.Track>
      <RSlider.Thumb className={cx("block h-5 w-5 rounded-full border-2 border-emerald-700 bg-white shadow-md transition-transform hover:scale-110", ring)} />
    </RSlider.Root>
  </div>
);

export function Segmented<T extends string>({ label, value, onChange, options }: { label?: string; value: T; onChange: (v: T) => void; options: readonly (readonly [T, string])[] }) {
  return (
    <div>
      {label && <p className="mb-1.5 text-sm font-semibold text-slate-800">{label}</p>}
      <RRadio.Root value={value} onValueChange={(v) => onChange(v as T)} aria-label={label} className="flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
        {options.map(([v, l]) => (
          <RRadio.Item key={v} value={v} className={cx("min-h-[44px] flex-1 whitespace-nowrap rounded-lg px-3 text-sm font-semibold text-slate-600 transition-colors hover:text-slate-900 data-[state=checked]:bg-white data-[state=checked]:text-emerald-800 data-[state=checked]:shadow-sm", ring)}>
            {l}
          </RRadio.Item>
        ))}
      </RRadio.Root>
    </div>
  );
}

export function Tabs({ tabs, defaultValue }: { tabs: { value: string; label: string; content: React.ReactNode }[]; defaultValue?: string }) {
  return (
    <RTabs.Root defaultValue={defaultValue || tabs[0].value}>
      <RTabs.List className="mb-5 flex flex-wrap gap-1 rounded-xl bg-slate-100 p-1">
        {tabs.map((t) => (
          <RTabs.Trigger key={t.value} value={t.value} className={cx("min-h-[44px] flex-1 whitespace-nowrap rounded-lg px-3 text-sm font-semibold text-slate-600 data-[state=active]:bg-white data-[state=active]:text-emerald-800 data-[state=active]:shadow-sm", ring)}>
            {t.label}
          </RTabs.Trigger>
        ))}
      </RTabs.List>
      {tabs.map((t) => <RTabs.Content key={t.value} value={t.value}>{t.content}</RTabs.Content>)}
    </RTabs.Root>
  );
}

const variants = {
  primary: "bg-emerald-700 text-white shadow-md shadow-emerald-900/10 hover:bg-emerald-800",
  secondary: "border border-slate-300 bg-white text-slate-900 hover:bg-slate-50",
  dark: "bg-slate-900 text-white hover:bg-slate-800",
};
export const Button: React.FC<React.ButtonHTMLAttributes<HTMLButtonElement> & { variant?: keyof typeof variants }> = ({ variant = "primary", className, ...p }) => (
  <button type="button" className={cx("btn-press inline-flex min-h-[44px] items-center justify-center gap-2 whitespace-nowrap rounded-xl px-5 text-sm font-bold transition-[color,background-color,border-color,transform] duration-150 disabled:pointer-events-none disabled:opacity-50", ring, variants[variant], className)} {...p} />
);

export const CopyButton: React.FC<{ text: string; label?: string; className?: string }> = ({ text, label = "Copy", className }) => {
  const [done, setDone] = React.useState(false);
  return (
    <Button variant="secondary" className={className} disabled={!text} onClick={async () => {
      await navigator.clipboard?.writeText(text);
      setDone(true);
      setTimeout(() => setDone(false), 1500);
    }}>
      {done ? <Check className="h-4 w-4 text-emerald-700" /> : <Copy className="h-4 w-4" />}
      {done ? "Copied" : label}
    </Button>
  );
};

// Big result tiles used by calculators
export const Stat: React.FC<{ label: string; value: React.ReactNode; strong?: boolean }> = ({ label, value, strong }) => (
  <div className={cx("rounded-xl border p-4", strong ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-slate-50")}>
    <p className="text-xs font-semibold text-slate-500">{label}</p>
    <p className={cx("mt-1 font-display font-bold tabular-nums break-words", strong ? "text-3xl text-emerald-900" : "text-xl text-slate-900")}>{value}</p>
  </div>
);

export const Panel: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <div className={cx("rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6", className)}>{children}</div>
);
