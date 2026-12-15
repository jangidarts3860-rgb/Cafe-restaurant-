import { AnimatePresence, motion } from 'motion/react';
import {
  CakeSlice,
  Coffee,
  Flame,
  Images,
  Minus,
  Pizza,
  Plus,
  Sandwich,
} from 'lucide-react';
import { useCafe } from '../context/CafeContext';
import { MenuItem } from '../types/cafe';
import { MAX_ITEM_QTY, UI_COPY } from '../utils/edgeGuards';
import { CafeImage } from './CafeImage';

export function FssaiMark({ isVeg }: { isVeg: boolean }) {
  return (
    <span
      title={isVeg ? 'Pure Veg (FSSAI)' : 'Non-Veg (FSSAI)'}
      aria-label={isVeg ? 'Vegetarian' : 'Non-Vegetarian'}
      className={`inline-flex h-4 w-4 shrink-0 items-center justify-center rounded-[4px] border-[1.5px] bg-[#FFFFFF] ${
        isVeg ? 'border-[#15803D]' : 'border-[#B91C1C]'
      }`}
    >
      {isVeg ? (
        <span className="h-2 w-2 rounded-full bg-[#15803D]" />
      ) : (
        <span className="h-0 w-0 border-x-[4px] border-b-[7px] border-x-transparent border-b-[#B91C1C]" />
      )}
    </span>
  );
}

const CATEGORY_VISUAL_META: Record<
  string,
  {
    bgClass: string;
    iconColor: string;
    label: string;
    Icon: typeof Coffee;
  }
> = {
  'Cold Coffee': {
    bgClass: 'bg-[#F2ECE3]',
    iconColor: 'text-[#6B574B]',
    label: 'Brewed Fresh',
    Icon: Coffee,
  },
  Burgers: {
    bgClass: 'bg-[#FDF3EF]',
    iconColor: 'text-[#BE4516]',
    label: 'Grill House',
    Icon: Sandwich,
  },
  'Maggi & Snacks': {
    bgClass: 'bg-[#FEF3C7]/70',
    iconColor: 'text-[#B45309]',
    label: 'Hot Kitchen',
    Icon: Flame,
  },
  Pizza: {
    bgClass: 'bg-[#FAE2D8]/75',
    iconColor: 'text-[#D9531E]',
    label: 'Oven Crisp',
    Icon: Pizza,
  },
  'Birthday Cakes': {
    bgClass: 'bg-[#F4EFE7]',
    iconColor: 'text-[#BE4516]',
    label: 'Eggless Bake',
    Icon: CakeSlice,
  },
};

export function DishVisual({
  item,
  size = 'card',
}: {
  item: MenuItem;
  size?: 'card' | 'featured' | 'thumb' | 'modal';
}) {
  const primaryImage = item.images && item.images.length > 0 ? item.images[0] : item.imageUrl;
  const photoCount =
    item.images && item.images.length > 0 ? item.images.length : item.imageUrl ? 1 : 0;

  const meta = CATEGORY_VISUAL_META[item.category] ?? CATEGORY_VISUAL_META['Cold Coffee'];
  const Icon = meta.Icon;

  const sizeClass =
    size === 'featured'
      ? 'aspect-[4/3] w-full rounded-t-[19px]'
      : size === 'modal'
        ? 'aspect-[16/10] w-full rounded-t-[20px]'
        : size === 'thumb'
          ? 'h-14 w-14 rounded-xl shrink-0'
          : 'h-26 w-26 sm:h-[112px] sm:w-[112px] rounded-2xl shrink-0';

  const unavailableClass = !item.isInStock ? 'grayscale opacity-65' : '';

  const fallbackTile = (
    <div
      className={`relative flex flex-col items-center justify-center overflow-hidden border border-[#EFECE6] ${meta.bgClass} ${sizeClass} ${unavailableClass}`}
      aria-label={`${item.name} — ${item.category}`}
    >
      <Icon
        className={`${meta.iconColor} ${
          size === 'thumb' ? 'h-5 w-5' : size === 'featured' || size === 'modal' ? 'h-10 w-10' : 'h-7 w-7'
        }`}
        strokeWidth={1.75}
      />
      {size !== 'thumb' && (
        <span className="mt-1.5 text-[10px] font-semibold tracking-wide text-[#6B574B]">
          {meta.label}
        </span>
      )}
    </div>
  );

  if (primaryImage) {
    return (
      <div className={`relative overflow-hidden bg-[#F2ECE3] ${sizeClass} ${unavailableClass}`}>
        <CafeImage
          src={primaryImage}
          alt={item.name}
          priority={size === 'modal'}
          wrapperClassName="relative h-full w-full overflow-hidden"
          className="h-full w-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.04] will-change-transform"
          fallback={fallbackTile}
        />
        {photoCount > 1 && size !== 'modal' && (
          <span
            aria-label={`${photoCount} photos available`}
            className="absolute bottom-1.5 right-1.5 inline-flex items-center gap-1 rounded-md bg-[#1E1611]/85 px-1.5 py-0.5 font-mono-num text-[10px] font-semibold text-[#FFFFFF] backdrop-blur-xs"
          >
            <Images className="h-2.5 w-2.5" />
            {photoCount}
          </span>
        )}
      </div>
    );
  }

  return fallbackTile;
}

export function QuantityControl({
  quantity,
  isInStock,
  shopOpen,
  onAdd,
  onDecrement,
  compact = false,
}: {
  quantity: number;
  isInStock: boolean;
  shopOpen: boolean;
  onAdd: () => void;
  onDecrement: () => void;
  compact?: boolean;
}) {
  const { locale } = useCafe();
  const copy = UI_COPY[locale];
  const atMax = quantity >= MAX_ITEM_QTY;

  // Fitts's Law Audit Fix: Generous >= 40-44px mobile touch targets
  if (!isInStock) {
    return (
      <span
        className={`inline-flex items-center justify-center rounded-xl border border-[#DDD4C7] bg-[#F2ECE3] font-semibold text-[#6B574B] whitespace-nowrap select-none ${
          compact ? 'h-10 px-3 text-xs' : 'h-11 min-w-[104px] px-3 text-xs'
        }`}
      >
        {copy.outOfStock}
      </span>
    );
  }

  return (
    <div className="relative inline-flex items-center justify-center">
      <AnimatePresence mode="popLayout" initial={false}>
        {quantity === 0 ? (
          <motion.button
            key="add-btn"
            type="button"
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            whileTap={{ scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 520, damping: 30 }}
            onClick={(e) => {
              e.stopPropagation();
              onAdd();
            }}
            aria-label={shopOpen ? 'Add item to cart' : 'Pre-order item for opening'}
            className={`inline-flex items-center justify-center gap-1 rounded-xl border border-[#D9531E] bg-[#FFFFFF] font-bold text-[#BE4516] shadow-xs transition-colors hover:bg-[#FDF3EF] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9531E] focus-visible:ring-offset-2 whitespace-nowrap cursor-pointer ${
              compact ? 'h-10 min-w-[92px] px-3.5 text-xs' : 'h-11 min-w-[108px] px-4 text-[13px]'
            }`}
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
            {shopOpen ? copy.add : copy.preOrderNow}
          </motion.button>
        ) : (
          <motion.div
            key="stepper"
            initial={{ scale: 0.92, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.92, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 520, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className={`inline-flex items-center justify-between rounded-xl bg-[#D9531E] text-[#FFFFFF] shadow-xs ${
              compact ? 'h-10 min-w-[96px] px-1' : 'h-11 min-w-[108px] px-1'
            }`}
          >
          <motion.button
            type="button"
            whileTap={{ scale: 0.86 }}
            onClick={(e) => {
              e.stopPropagation();
              onDecrement();
            }}
            aria-label="Decrease quantity"
            className="flex h-9 w-9 items-center justify-center rounded-lg transition-colors hover:bg-[#BE4516] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF] cursor-pointer"
          >
            <Minus className="h-3.5 w-3.5" strokeWidth={2.5} />
          </motion.button>
          <motion.span
            key={quantity}
            initial={{ scale: 1.28, opacity: 0.7 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: 'spring', stiffness: 500, damping: 25 }}
            className="min-w-[22px] text-center text-[13px] font-bold tabular-nums select-none"
          >
            {quantity}
          </motion.span>
          <motion.button
            type="button"
            whileTap={atMax ? undefined : { scale: 0.86 }}
            onClick={(e) => {
              e.stopPropagation();
              onAdd();
            }}
            aria-label={atMax ? `Maximum ${MAX_ITEM_QTY} reached` : 'Increase quantity'}
            className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FFFFFF] cursor-pointer ${
              atMax ? 'opacity-50' : 'hover:bg-[#BE4516]'
            }`}
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
          </motion.button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
