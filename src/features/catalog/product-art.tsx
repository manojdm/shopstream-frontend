import {
  Armchair,
  BatteryCharging,
  BedDouble,
  Bean,
  Cable,
  Coffee,
  Cog,
  CookingPot,
  Cpu,
  Dumbbell,
  Filter,
  Footprints,
  GlassWater,
  Headphones,
  Home,
  Keyboard,
  Lamp,
  Laptop,
  Layers,
  Moon,
  Shirt,
  Speaker,
  Sprout,
  Usb,
  Watch,
  Webcam,
  Wind,
  type LucideIcon,
} from 'lucide-react';
import Image from 'next/image';
import { createElement, type CSSProperties } from 'react';
import { cn } from '@/lib/utils';

function Cap({ className, strokeWidth = 1.75 }: { className?: string; strokeWidth?: string | number }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth={strokeWidth} aria-hidden>
      <path d="M3 15h18" strokeLinecap="round" />
      <path d="M5 15c.6-4 4-7 7-7s6.4 3 7 7" />
      <path d="M12 8v-2" strokeLinecap="round" />
    </svg>
  );
}

type ArtIcon = LucideIcon | typeof Cap;

const NAME_ICONS: Array<[RegExp, ArtIcon]> = [
  [/earbud|headphone/, Headphones],
  [/speaker/, Speaker],
  [/charger|power/, BatteryCharging],
  [/cable/, Cable],
  [/hub|adapter|dongle/, Usb],
  [/keyboard/, Keyboard],
  [/webcam/, Webcam],
  [/watch/, Watch],
  [/lamp/, Lamp],
  [/kettle/, CookingPot],
  [/grinder/, Cog],
  [/filter/, Filter],
  [/beans/, Bean],
  [/mug/, Coffee],
  [/bottle/, GlassWater],
  [/stand/, Laptop],
  [/cushion/, Armchair],
  [/blanket/, BedDouble],
  [/diffuser/, Wind],
  [/planter/, Sprout],
  [/roller/, Dumbbell],
  [/noise|sleep/, Moon],
  [/jacket|shell/, Layers],
  [/shirt|tee|hoodie/, Shirt],
  [/sock|shoe/, Footprints],
  [/cap|beanie|hat/, Cap],
  [/leggings|shorts/, Shirt],
];

const TAG_ICONS: Array<[string, LucideIcon]> = [
  ['audio', Headphones],
  ['power', BatteryCharging],
  ['usb', Usb],
  ['coffee', Coffee],
  ['running', Footprints],
  ['desk', Lamp],
  ['cozy', Armchair],
  ['hydration', GlassWater],
  ['sleep', Moon],
  ['video', Webcam],
  ['typing', Keyboard],
];

export function ProductArt({
  product,
  className,
}: {
  product: { id: string; name: string; tags: string[]; category: string; imageUrl: string | null };
  className?: string;
}) {
  if (product.imageUrl) {
    return (
      <Image
        src={product.imageUrl}
        alt=""
        width={640}
        height={800}
        className={cn('aspect-[4/5] w-full rounded-xl object-cover', className)}
      />
    );
  }
  const shift = lightnessShift(product.id);
  return (
    <div
      data-art={product.category}
      className={cn('relative aspect-[4/5] w-full overflow-hidden rounded-xl', className)}
      aria-hidden
    >
      <div
        className="product-art-well absolute inset-0"
        style={{ filter: `brightness(${1 + shift})` } as CSSProperties}
      />
      <span aria-hidden className="absolute text-[var(--art-ink)] opacity-[0.12]" style={decorationStyle(product.id)} />
      {createElement(iconFor(product), {
        className: 'absolute top-1/2 left-1/2 size-[28%] -translate-x-1/2 -translate-y-1/2 text-[var(--art-ink)]',
        strokeWidth: 1.75,
      })}
      <span className="sr-only">{product.name}</span>
    </div>
  );
}

function iconFor(product: { name: string; tags: string[]; category: string }): ArtIcon {
  const name = product.name.toLowerCase();
  for (const [pattern, icon] of NAME_ICONS) {
    if (pattern.test(name)) return icon;
  }
  for (const [tag, icon] of TAG_ICONS) {
    if (product.tags.includes(tag)) return icon;
  }
  if (product.category === 'APPAREL') return Shirt;
  if (product.category === 'HOME') return Home;
  return Cpu;
}

/** ±4% so neighbouring wells of the same category are not identical. */
function lightnessShift(id: string): number {
  return (hashOf(id) % 9 - 4) / 100;
}

/** A second shape, placed differently per product, so neighbouring wells are not copies. */
function decorationStyle(id: string): CSSProperties {
  const hash = hashOf(id);
  const size = 28 + (hash % 5) * 8;
  const radius = hash % 3 === 0 ? '999px' : hash % 3 === 1 ? '30%' : '4px';
  return {
    width: size,
    height: hash % 2 === 0 ? size : Math.round(size * 0.55),
    borderRadius: radius,
    background: 'currentColor',
    top: `${12 + (hash % 7) * 4}%`,
    left: hash % 2 === 0 ? '8%' : undefined,
    right: hash % 2 === 0 ? undefined : '8%',
  };
}

function hashOf(id: string): number {
  let hash = 0;
  for (const char of id) hash = (hash * 33 + char.charCodeAt(0)) % 997;
  return hash;
}
