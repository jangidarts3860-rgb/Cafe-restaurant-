import React, { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Cake,
  CheckCircle2,
  FolderPlus,
  ImagePlus,
  Images,
  Leaf,
  Loader2,
  Plus,
  RotateCcw,
  SlidersHorizontal,
  Star,
  Trash2,
  X,
} from 'lucide-react';
import { getCategoryCustomization, SEED_IMAGE_MAP } from '../data/seedData';
import { DishOption, MenuCategory, MenuItem } from '../types/cafe';
import {
  compressImageToWebP,
  useBodyScrollLock,
  useEscapeKey,
} from '../utils/edgeGuards';
import { FssaiMark } from './DishVisual';

const MAX_DISH_PHOTOS = 5;
const MAX_OPTIONS_PER_GROUP = 8;

const STUDIO_LIBRARY_PHOTOS = [
  { label: 'Cold Coffee', url: SEED_IMAGE_MAP['item-1'] },
  { label: 'Hazelnut Coffee', url: SEED_IMAGE_MAP['item-4'] },
  { label: 'Oreo Shake', url: SEED_IMAGE_MAP['item-5'] },
  { label: 'Paneer Burger', url: SEED_IMAGE_MAP['item-2'] },
  { label: 'Aloo Burger', url: SEED_IMAGE_MAP['item-6'] },
  { label: 'Chicken Burger', url: SEED_IMAGE_MAP['item-7'] },
  { label: 'Cheese Maggi', url: SEED_IMAGE_MAP['item-8'] },
  { label: 'Kurkure Momos', url: SEED_IMAGE_MAP['item-9'] },
  { label: 'Peri-Peri Fries', url: SEED_IMAGE_MAP['item-10'] },
  { label: 'Paneer Sandwich', url: SEED_IMAGE_MAP['item-11'] },
  { label: 'Farmhouse Pizza', url: SEED_IMAGE_MAP['item-3'] },
  { label: 'Margherita Pizza', url: SEED_IMAGE_MAP['item-12'] },
  { label: 'Truffle Cake', url: SEED_IMAGE_MAP['item-13'] },
  { label: 'Butterscotch Cake', url: SEED_IMAGE_MAP['item-14'] },
];

interface DraftOption {
  id: string;
  label: string;
  priceDelta: string;
}

export interface AdminDishModalProps {
  open: boolean;
  editingItem: MenuItem | null;
  existingItems: MenuItem[];
  categories: MenuCategory[];
  onCreateCategory: (name: string) => boolean;
  onClose: () => void;
  onSave: (payload: Omit<MenuItem, 'id'>, editingId: string | null) => void;
}

export function AdminDishModal({
  open,
  editingItem,
  existingItems,
  categories,
  onCreateCategory,
  onClose,
  onSave,
}: AdminDishModalProps) {
  const [dishName, setDishName] = useState('');
  const [dishCategory, setDishCategory] = useState<MenuCategory>(categories[0] || 'Cold Coffee');
  const [dishPrice, setDishPrice] = useState('');
  const [dishDesc, setDishDesc] = useState('');
  const [dishPrepTime, setDishPrepTime] = useState('10–12 mins');
  const [dishServingSize, setDishServingSize] = useState('');
  const [dishSpiceLevel, setDishSpiceLevel] = useState<'' | 'Mild' | 'Medium' | 'Spicy'>('');
  const [dishIsVeg, setDishIsVeg] = useState(true);
  const [dishIsBestseller, setDishIsBestseller] = useState(false);
  const [dishIsJain, setDishIsJain] = useState(false);
  const [dishIsEggless, setDishIsEggless] = useState(false);
  const [dishImages, setDishImages] = useState<string[]>([]);

  // Inline new category creation
  const [showNewCatInput, setShowNewCatInput] = useState(false);
  const [newCatDraft, setNewCatDraft] = useState('');

  // Per-dish custom Sizes & Add-ons override
  const [useCustomOptions, setUseCustomOptions] = useState(false);
  const [variantTitleDraft, setVariantTitleDraft] = useState('Choose Size');
  const [variantsDraft, setVariantsDraft] = useState<DraftOption[]>([]);
  const [addonsDraft, setAddonsDraft] = useState<DraftOption[]>([]);

  const [isCompressing, setIsCompressing] = useState(false);
  const [uploadSummary, setUploadSummary] = useState('');
  const [showStudioPicker, setShowStudioPicker] = useState(false);
  const [formError, setFormError] = useState('');

  useBodyScrollLock(open);
  useEscapeKey(open, onClose);

  // Hydrate form whenever modal opens or switches between Add / Edit
  useEffect(() => {
    if (!open) return;
    if (editingItem) {
      setDishName(editingItem.name);
      setDishCategory(editingItem.category);
      setDishPrice(String(editingItem.price));
      setDishDesc(editingItem.description);
      setDishPrepTime(editingItem.prepTime || '10–12 mins');
      setDishServingSize(editingItem.servingSize || '');
      setDishSpiceLevel(editingItem.spiceLevel || '');
      setDishIsVeg(editingItem.isVeg);
      setDishIsBestseller(editingItem.isBestseller);
      setDishIsJain(Boolean(editingItem.isJainAvailable));
      setDishIsEggless(Boolean(editingItem.isEggless));
      const initialPhotos =
        editingItem.images && editingItem.images.length > 0
          ? editingItem.images
          : editingItem.imageUrl
            ? [editingItem.imageUrl]
            : [];
      setDishImages(initialPhotos.slice(0, MAX_DISH_PHOTOS));

      const hasOverrides =
        editingItem.customVariants !== undefined || editingItem.customAddons !== undefined;
      const catCfg = getCategoryCustomization(editingItem.category);
      setUseCustomOptions(hasOverrides);
      setVariantTitleDraft(editingItem.customVariantTitle || catCfg.variantTitle || 'Choose Size');
      setVariantsDraft(
        (editingItem.customVariants ?? catCfg.variants ?? []).map((v) => ({
          id: v.id,
          label: v.label,
          priceDelta: String(v.priceDelta),
        }))
      );
      setAddonsDraft(
        (editingItem.customAddons ?? catCfg.addons ?? []).map((a) => ({
          id: a.id,
          label: a.label,
          priceDelta: String(a.priceDelta),
        }))
      );
    } else {
      const defaultCat = categories[0] || 'Cold Coffee';
      const catCfg = getCategoryCustomization(defaultCat);
      setDishName('');
      setDishCategory(defaultCat);
      setDishPrice('');
      setDishDesc('');
      setDishPrepTime('10–12 mins');
      setDishServingSize('');
      setDishSpiceLevel('');
      setDishIsVeg(true);
      setDishIsBestseller(false);
      setDishIsJain(false);
      setDishIsEggless(defaultCat === 'Birthday Cakes');
      setDishImages([]);
      setUseCustomOptions(false);
      setVariantTitleDraft(catCfg.variantTitle || 'Choose Size');
      setVariantsDraft(
        (catCfg.variants ?? []).map((v) => ({
          id: v.id,
          label: v.label,
          priceDelta: String(v.priceDelta),
        }))
      );
      setAddonsDraft(
        (catCfg.addons ?? []).map((a) => ({
          id: a.id,
          label: a.label,
          priceDelta: String(a.priceDelta),
        }))
      );
    }
    setShowNewCatInput(false);
    setNewCatDraft('');
    setUploadSummary('');
    setShowStudioPicker(false);
    setFormError('');
    // Only re-hydrate when modal opens or switches dish (NOT when adding a new category inline)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, editingItem]);

  const isDuplicateDishName = useMemo(() => {
    const clean = dishName.trim().toLowerCase();
    if (clean.length < 2) return false;
    return existingItems.some(
      (m) => m.name.trim().toLowerCase() === clean && m.id !== editingItem?.id
    );
  }, [dishName, editingItem?.id, existingItems]);

  const remainingSlots = Math.max(0, MAX_DISH_PHOTOS - dishImages.length);

  const handleEnableCustomOptions = () => {
    if (!useCustomOptions) {
      const catCfg = getCategoryCustomization(dishCategory);
      setVariantTitleDraft(catCfg.variantTitle || 'Choose Size');
      setVariantsDraft(
        (catCfg.variants ?? []).map((v) => ({
          id: v.id,
          label: v.label,
          priceDelta: String(v.priceDelta),
        }))
      );
      setAddonsDraft(
        (catCfg.addons ?? []).map((a) => ({
          id: a.id,
          label: a.label,
          priceDelta: String(a.priceDelta),
        }))
      );
      setUseCustomOptions(true);
    } else {
      setUseCustomOptions(false);
    }
  };

  const handleInlineCreateCategory = () => {
    const trimmed = newCatDraft.trim().replace(/\s+/g, ' ');
    if (trimmed.length < 2) {
      setFormError('New category name must be at least 2 characters.');
      return;
    }
    const ok = onCreateCategory(trimmed);
    if (ok) {
      setDishCategory(trimmed);
      setNewCatDraft('');
      setShowNewCatInput(false);
      setFormError('');
    }
  };

  // Multi-file upload with HTML5 Canvas WebP auto-compression
  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = Array.from(e.target.files || []);
    e.target.value = '';
    if (fileList.length === 0) return;

    if (remainingSlots <= 0) {
      setFormError(`Maximum ${MAX_DISH_PHOTOS} photos allowed per dish. Remove one to add more.`);
      return;
    }

    const toProcess = fileList.slice(0, remainingSlots);
    const skippedCount = fileList.length - toProcess.length;

    setIsCompressing(true);
    setFormError('');

    let totalOrigKB = 0;
    let totalCompKB = 0;
    const addedUrls: string[] = [];
    const failedMsgs: string[] = [];

    for (const file of toProcess) {
      try {
        const res = await compressImageToWebP(file);
        addedUrls.push(res.dataUrl);
        totalOrigKB += res.originalKB;
        totalCompKB += res.compressedKB;
      } catch (err) {
        failedMsgs.push(
          err instanceof Error ? err.message : `Could not read ${file.name}.`
        );
      }
    }

    if (addedUrls.length > 0) {
      setDishImages((prev) => [...prev, ...addedUrls].slice(0, MAX_DISH_PHOTOS));
      setUploadSummary(
        `Added ${addedUrls.length} ${addedUrls.length === 1 ? 'photo' : 'photos'} (${totalOrigKB} KB → ${totalCompKB} KB WebP)`
      );
    }

    if (failedMsgs.length > 0) {
      setFormError(failedMsgs[0]);
    } else if (skippedCount > 0) {
      setFormError(
        `Added ${addedUrls.length} photo(s). ${skippedCount} skipped because max limit is ${MAX_DISH_PHOTOS} photos per dish.`
      );
    }

    setIsCompressing(false);
  };

  const handleAddStudioPhoto = (url: string) => {
    if (dishImages.includes(url)) {
      setFormError('That photo is already in this dish gallery.');
      return;
    }
    if (dishImages.length >= MAX_DISH_PHOTOS) {
      setFormError(`Maximum ${MAX_DISH_PHOTOS} photos allowed per dish.`);
      return;
    }
    setFormError('');
    setDishImages((prev) => [...prev, url]);
    setUploadSummary('Added studio photo to dish gallery.');
  };

  const handleSetCover = (idx: number) => {
    if (idx <= 0 || idx >= dishImages.length) return;
    setDishImages((prev) => {
      const next = [...prev];
      const [picked] = next.splice(idx, 1);
      return [picked, ...next];
    });
  };

  const handleMovePhoto = (idx: number, direction: -1 | 1) => {
    const target = idx + direction;
    if (target < 0 || target >= dishImages.length) return;
    setDishImages((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const handleRemovePhoto = (idx: number) => {
    setDishImages((prev) => prev.filter((_, i) => i !== idx));
    setFormError('');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(dishPrice);

    if (dishName.trim().length < 2) {
      setFormError('Enter a dish name (at least 2 characters).');
      return;
    }
    if (!Number.isFinite(numericPrice) || numericPrice < 1 || numericPrice > 50000) {
      setFormError('Enter a valid price between ₹1 and ₹50,000.');
      return;
    }

    let parsedVariants: DishOption[] | undefined = undefined;
    let parsedAddons: DishOption[] | undefined = undefined;
    let parsedVariantTitle: string | undefined = undefined;

    if (useCustomOptions) {
      parsedVariants = [];
      for (const v of variantsDraft) {
        const cleanLabel = v.label.trim();
        if (!cleanLabel) continue;
        const delta = Number(v.priceDelta === '' ? 0 : v.priceDelta);
        if (!Number.isFinite(delta) || delta < 0 || delta > 5000) {
          setFormError(`Variant "${cleanLabel}" extra price must be between ₹0 and ₹5,000.`);
          return;
        }
        parsedVariants.push({
          id: v.id,
          label: cleanLabel,
          priceDelta: Math.round(delta),
        });
      }

      parsedAddons = [];
      for (const a of addonsDraft) {
        const cleanLabel = a.label.trim();
        if (!cleanLabel) continue;
        const delta = Number(a.priceDelta === '' ? 0 : a.priceDelta);
        if (!Number.isFinite(delta) || delta < 0 || delta > 2000) {
          setFormError(`Add-on "${cleanLabel}" price must be between ₹0 and ₹2,000.`);
          return;
        }
        parsedAddons.push({
          id: a.id,
          label: cleanLabel,
          priceDelta: Math.round(delta),
        });
      }
      parsedVariantTitle = variantTitleDraft.trim() || 'Choose Size';
    }

    onSave(
      {
        name: dishName.trim(),
        category: dishCategory,
        price: Math.round(numericPrice),
        description:
          dishDesc.trim() || `Freshly prepared ${dishCategory.toLowerCase()} house special.`,
        prepTime: dishPrepTime.trim() || undefined,
        servingSize: dishServingSize.trim() || undefined,
        spiceLevel: dishSpiceLevel || undefined,
        isVeg: dishIsVeg,
        isBestseller: dishIsBestseller,
        isJainAvailable: dishIsJain,
        isEggless: dishIsEggless,
        isInStock: editingItem ? editingItem.isInStock : true,
        images: dishImages,
        imageUrl: dishImages[0] || undefined,
        customVariantTitle: parsedVariantTitle,
        customVariants: parsedVariants,
        customAddons: parsedAddons,
      },
      editingItem?.id || null
    );
    onClose();
  };

  const categoryDefaults = getCategoryCustomization(dishCategory);

  return (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={editingItem ? 'Edit menu dish' : 'Add new menu dish'}
          className="fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-4"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1E1611]/60 backdrop-blur-xs"
          />

          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            className="relative z-10 flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl bg-[#FAF7F2] shadow-cafe-sheet sm:rounded-3xl"
          >
            {/* Header */}
            <div className="flex shrink-0 items-center justify-between border-b border-[#EFECE6] bg-[#FFFFFF] px-5 py-4">
              <div className="min-w-0">
                <h2 className="font-display truncate text-lg font-bold text-[#1E1611]">
                  {editingItem ? 'Edit Menu Dish' : 'Add New Menu Dish'}
                </h2>
                <p className="text-xs text-[#6B574B]">
                  Full product control — photos, dietary tags, custom sizes &amp; add-ons
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close dish modal"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F2ECE3] text-[#1E1611] hover:bg-[#ECE4D9] cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form
              id="admin-dish-form"
              onSubmit={handleSubmit}
              className="min-h-0 flex-1 space-y-5 overflow-y-auto p-5"
            >
              {formError && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-xl border border-[#B91C1C]/20 bg-[#FEE2E2] px-3.5 py-2.5 text-xs font-medium text-[#B91C1C]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* MULTI-PHOTO GALLERY MANAGER */}
              <section className="space-y-3 rounded-2xl border border-[#EFECE6] bg-[#FFFFFF] p-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="flex items-center gap-1.5 text-xs font-bold text-[#1E1611]">
                      <Images className="h-4 w-4 text-[#D9531E]" />
                      Dish Photo Gallery
                    </h3>
                    <p className="mt-0.5 text-[11px] text-[#6B574B]">
                      First photo is the card cover. Customers swipe all angles cleanly.
                    </p>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-[#1E1611] tabular-nums">
                    {dishImages.length} / {MAX_DISH_PHOTOS}
                  </span>
                </div>

                {/* Gallery Grid */}
                {dishImages.length > 0 && (
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {dishImages.map((src, idx) => (
                      <div
                        key={`${src.slice(0, 28)}-${idx}`}
                        className="overflow-hidden rounded-xl border border-[#EFECE6] bg-[#FAF7F2]"
                      >
                        <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#F2ECE3]">
                          <img
                            src={src}
                            alt={`${dishName || 'Dish'} photo ${idx + 1}`}
                            referrerPolicy="no-referrer"
                            className="h-full w-full object-cover"
                          />
                          {idx === 0 && (
                            <span className="absolute left-1.5 top-1.5 rounded-md bg-[#1E1611]/85 px-2 py-0.5 text-[10px] font-bold text-[#FFFFFF]">
                              Cover
                            </span>
                          )}
                          <span className="absolute bottom-1.5 right-1.5 rounded-md bg-[#1E1611]/75 px-1.5 py-0.5 font-mono-num text-[10px] font-semibold text-[#FFFFFF] tabular-nums">
                            #{idx + 1}
                          </span>
                        </div>

                        <div className="flex items-center justify-between gap-1 border-t border-[#EFECE6] p-1.5">
                          <div className="flex items-center gap-1">
                            {idx > 0 ? (
                              <button
                                type="button"
                                onClick={() => handleSetCover(idx)}
                                title="Set as main cover photo"
                                aria-label={`Set photo ${idx + 1} as cover`}
                                className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#FDF3EF] px-2 text-[10px] font-bold text-[#BE4516] hover:bg-[#FAE2D8] cursor-pointer"
                              >
                                <Star className="h-3 w-3" />
                                Cover
                              </button>
                            ) : (
                              <span className="px-1.5 text-[10px] font-semibold text-[#15803D]">
                                Main
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-0.5">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMovePhoto(idx, -1)}
                              aria-label={`Move photo ${idx + 1} left`}
                              className="flex h-8 w-7 items-center justify-center rounded-lg text-[#6B574B] hover:bg-[#EFECE6] hover:text-[#1E1611] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowLeft className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === dishImages.length - 1}
                              onClick={() => handleMovePhoto(idx, 1)}
                              aria-label={`Move photo ${idx + 1} right`}
                              className="flex h-8 w-7 items-center justify-center rounded-lg text-[#6B574B] hover:bg-[#EFECE6] hover:text-[#1E1611] disabled:opacity-30 cursor-pointer"
                            >
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemovePhoto(idx)}
                              aria-label={`Remove photo ${idx + 1}`}
                              className="flex h-8 w-8 items-center justify-center rounded-lg text-[#6B574B] hover:bg-[#FEE2E2] hover:text-[#B91C1C] cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {uploadSummary && (
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
                    <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                    <span>{uploadSummary}</span>
                  </p>
                )}

                {remainingSlots > 0 && (
                  <div className="flex flex-col gap-2 sm:flex-row">
                    <label className="flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-[#CFC3B5] bg-[#FAF7F2] px-4 text-xs font-semibold text-[#1E1611] transition-colors hover:border-[#D9531E] hover:bg-[#FDF3EF] hover:text-[#BE4516] sm:flex-1">
                      {isCompressing ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin text-[#D9531E]" />
                          <span>Compressing WebP…</span>
                        </>
                      ) : (
                        <>
                          <ImagePlus className="h-4 w-4 text-[#D9531E]" />
                          <span>
                            Upload {dishImages.length > 0 ? 'More' : ''} Photos (Multiple)
                          </span>
                        </>
                      )}
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={isCompressing}
                        onChange={handleFilesSelected}
                        className="sr-only"
                      />
                    </label>

                    <button
                      type="button"
                      onClick={() => setShowStudioPicker((v) => !v)}
                      className="inline-flex h-11 items-center justify-center gap-1.5 rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] px-4 text-xs font-semibold text-[#6B574B] transition-colors hover:border-[#1E1611]/30 hover:text-[#1E1611] whitespace-nowrap cursor-pointer"
                    >
                      <Images className="h-4 w-4" />
                      {showStudioPicker ? 'Hide Library' : 'Cafe Photo Library'}
                    </button>
                  </div>
                )}

                <AnimatePresence initial={false}>
                  {showStudioPicker && remainingSlots > 0 && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="rounded-xl border border-[#EFECE6] bg-[#FAF7F2] p-3">
                        <p className="mb-2 text-[11px] font-semibold text-[#6B574B]">
                          Tap any studio photo to add it to this dish gallery:
                        </p>
                        <div className="scrollbar-none flex gap-2 overflow-x-auto pb-1">
                          {STUDIO_LIBRARY_PHOTOS.map((sample) => {
                            const alreadyAdded = dishImages.includes(sample.url);
                            return (
                              <button
                                key={sample.label}
                                type="button"
                                disabled={alreadyAdded}
                                onClick={() => handleAddStudioPhoto(sample.url)}
                                className="group flex w-20 shrink-0 flex-col items-center gap-1 rounded-lg border border-[#EFECE6] bg-[#FFFFFF] p-1 text-center transition-colors hover:border-[#D9531E] disabled:opacity-40 cursor-pointer"
                              >
                                <img
                                  src={sample.url}
                                  alt={sample.label}
                                  referrerPolicy="no-referrer"
                                  className="h-12 w-full rounded-md object-cover"
                                />
                                <span className="w-full truncate text-[10px] font-medium text-[#1E1611]">
                                  {alreadyAdded ? 'Added' : sample.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </section>

              {/* CORE DISH DETAILS */}
              <div className="space-y-4">
                <div>
                  <label
                    htmlFor="dish-name-input"
                    className="mb-1 block text-xs font-semibold text-[#1E1611]"
                  >
                    Dish Name <span className="text-[#B91C1C]">*</span>
                  </label>
                  <input
                    id="dish-name-input"
                    type="text"
                    maxLength={70}
                    value={dishName}
                    onChange={(e) => setDishName(e.target.value)}
                    placeholder="e.g., Caramel Iced Latte"
                    className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] px-3.5 text-sm text-[#1E1611] placeholder:text-[#877367] focus:border-[#D9531E] focus:outline-none"
                  />
                  {isDuplicateDishName && (
                    <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-[#B45309]">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                      A dish with this name already exists in your menu.
                    </p>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <div className="mb-1 flex items-center justify-between gap-2">
                      <label
                        htmlFor="dish-cat-select"
                        className="text-xs font-semibold text-[#1E1611]"
                      >
                        Category
                      </label>
                      <button
                        type="button"
                        onClick={() => setShowNewCatInput((v) => !v)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#D9531E] hover:underline cursor-pointer"
                      >
                        <FolderPlus className="h-3 w-3" />
                        {showNewCatInput ? 'Cancel' : '+ New'}
                      </button>
                    </div>

                    {showNewCatInput ? (
                      <div className="flex items-center gap-1.5">
                        <input
                          type="text"
                          maxLength={32}
                          value={newCatDraft}
                          onChange={(e) => setNewCatDraft(e.target.value)}
                          placeholder="e.g., Pasta & Sides"
                          className="h-11 min-w-0 flex-1 rounded-xl border border-[#D9531E] bg-[#FFFFFF] px-3 text-sm text-[#1E1611] focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={handleInlineCreateCategory}
                          className="inline-flex h-11 shrink-0 items-center rounded-xl bg-[#1E1611] px-3 text-xs font-semibold text-[#FAF7F2] hover:bg-[#2C1E16] cursor-pointer"
                        >
                          Add
                        </button>
                      </div>
                    ) : (
                      <select
                        id="dish-cat-select"
                        value={dishCategory}
                        onChange={(e) => setDishCategory(e.target.value as MenuCategory)}
                        className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] px-3 text-sm text-[#1E1611] focus:border-[#D9531E] focus:outline-none"
                      >
                        {categories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="dish-price-input"
                      className="mb-1 block text-xs font-semibold text-[#1E1611]"
                    >
                      Base Price (₹) <span className="text-[#B91C1C]">*</span>
                    </label>
                    <input
                      id="dish-price-input"
                      type="number"
                      inputMode="decimal"
                      min={1}
                      max={50000}
                      value={dishPrice}
                      onChange={(e) => setDishPrice(e.target.value)}
                      placeholder="149"
                      className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] px-3.5 font-mono-num text-sm text-[#1E1611] placeholder:text-[#877367] focus:border-[#D9531E] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="dish-desc-input"
                    className="mb-1 block text-xs font-semibold text-[#1E1611]"
                  >
                    Short Appetizing Description
                  </label>
                  <textarea
                    id="dish-desc-input"
                    rows={2}
                    maxLength={140}
                    value={dishDesc}
                    onChange={(e) => setDishDesc(e.target.value)}
                    placeholder="Rich espresso over chilled milk with salted caramel drizzle"
                    className="w-full rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] px-3.5 py-2.5 text-sm text-[#1E1611] placeholder:text-[#877367] focus:border-[#D9531E] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div>
                    <label
                      htmlFor="dish-prep-input"
                      className="mb-1 block text-xs font-semibold text-[#1E1611]"
                    >
                      Prep Time
                    </label>
                    <input
                      id="dish-prep-input"
                      type="text"
                      maxLength={24}
                      value={dishPrepTime}
                      onChange={(e) => setDishPrepTime(e.target.value)}
                      placeholder="10–12 mins"
                      className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] px-3.5 text-sm text-[#1E1611] focus:border-[#D9531E] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="dish-serve-input"
                      className="mb-1 block text-xs font-semibold text-[#1E1611]"
                    >
                      Serving Size
                    </label>
                    <input
                      id="dish-serve-input"
                      type="text"
                      maxLength={32}
                      value={dishServingSize}
                      onChange={(e) => setDishServingSize(e.target.value)}
                      placeholder="350 ml glass"
                      className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] px-3.5 text-sm text-[#1E1611] focus:border-[#D9531E] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="dish-spice-select"
                      className="mb-1 block text-xs font-semibold text-[#1E1611]"
                    >
                      Spice Level
                    </label>
                    <select
                      id="dish-spice-select"
                      value={dishSpiceLevel}
                      onChange={(e) =>
                        setDishSpiceLevel(e.target.value as '' | 'Mild' | 'Medium' | 'Spicy')
                      }
                      className="h-11 w-full rounded-xl border border-[#DDD4C7] bg-[#FFFFFF] px-3 text-sm text-[#1E1611] focus:border-[#D9531E] focus:outline-none"
                    >
                      <option value="">Not Applicable</option>
                      <option value="Mild">Mild</option>
                      <option value="Medium">Medium</option>
                      <option value="Spicy">Spicy</option>
                    </select>
                  </div>
                </div>

                {/* Dietary, Jain, Eggless & Bestseller Controls */}
                <div className="space-y-3 rounded-2xl border border-[#EFECE6] bg-[#FFFFFF] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setDishIsVeg(true)}
                        className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
                          dishIsVeg
                            ? 'border-[#15803D] bg-[#DCFCE7] text-[#15803D]'
                            : 'border-[#DDD4C7] bg-[#FFFFFF] text-[#6B574B]'
                        }`}
                      >
                        <FssaiMark isVeg />
                        Pure Veg
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setDishIsVeg(false);
                          setDishIsJain(false);
                          setDishIsEggless(false);
                        }}
                        className={`inline-flex h-10 items-center gap-1.5 rounded-lg border px-3 text-xs font-semibold cursor-pointer ${
                          !dishIsVeg
                            ? 'border-[#B91C1C] bg-[#FEE2E2] text-[#B91C1C]'
                            : 'border-[#DDD4C7] bg-[#FFFFFF] text-[#6B574B]'
                        }`}
                      >
                        <FssaiMark isVeg={false} />
                        Non-Veg
                      </button>
                    </div>

                    <label className="inline-flex h-10 cursor-pointer items-center gap-2 text-xs font-semibold text-[#1E1611]">
                      <input
                        type="checkbox"
                        checked={dishIsBestseller}
                        onChange={(e) => setDishIsBestseller(e.target.checked)}
                        className="h-4 w-4 rounded accent-[#D9531E]"
                      />
                      Highlight as Bestseller
                    </label>
                  </div>

                  {dishIsVeg && (
                    <div className="flex flex-wrap items-center gap-2.5 border-t border-[#EFECE6] pt-3">
                      <button
                        type="button"
                        aria-pressed={dishIsJain}
                        onClick={() => setDishIsJain((v) => !v)}
                        className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                          dishIsJain
                            ? 'border-[#15803D] bg-[#DCFCE7]/80 text-[#15803D]'
                            : 'border-[#DDD4C7] bg-[#FAF7F2] text-[#6B574B] hover:text-[#1E1611]'
                        }`}
                      >
                        <Leaf className="h-3.5 w-3.5" />
                        Jain Prep Available
                      </button>

                      <button
                        type="button"
                        aria-pressed={dishIsEggless}
                        onClick={() => setDishIsEggless((v) => !v)}
                        className={`inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors cursor-pointer ${
                          dishIsEggless
                            ? 'border-[#15803D] bg-[#DCFCE7]/80 text-[#15803D]'
                            : 'border-[#DDD4C7] bg-[#FAF7F2] text-[#6B574B] hover:text-[#1E1611]'
                        }`}
                      >
                        <Cake className="h-3.5 w-3.5" />
                        100% Eggless Tag
                      </button>
                    </div>
                  )}
                </div>

                {/* PER-DISH CUSTOM SIZES / VARIANTS & ADD-ONS */}
                <section className="space-y-3 rounded-2xl border border-[#EFECE6] bg-[#FFFFFF] p-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="flex items-center gap-1.5 text-xs font-bold text-[#1E1611]">
                        <SlidersHorizontal className="h-4 w-4 text-[#D9531E]" />
                        Sizes &amp; Add-ons Pricing
                      </h3>
                      <p className="mt-0.5 text-[11px] text-[#6B574B]">
                        {useCustomOptions
                          ? 'Custom options active for this dish only.'
                          : `Using ${dishCategory} defaults (${categoryDefaults.variants?.length || 0} sizes, ${categoryDefaults.addons.length} add-ons).`}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleEnableCustomOptions}
                      className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                        useCustomOptions
                          ? 'border-[#DDD4C7] bg-[#FAF7F2] text-[#6B574B] hover:text-[#1E1611]'
                          : 'border-[#F4C1AE] bg-[#FDF3EF] text-[#BE4516] hover:bg-[#FAE2D8]'
                      }`}
                    >
                      {useCustomOptions ? (
                        <>
                          <RotateCcw className="h-3.5 w-3.5" />
                          Use Category Default
                        </>
                      ) : (
                        <>
                          <SlidersHorizontal className="h-3.5 w-3.5" />
                          Customize Options
                        </>
                      )}
                    </button>
                  </div>

                  <AnimatePresence initial={false}>
                    {useCustomOptions && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="overflow-hidden"
                      >
                        <div className="space-y-4 border-t border-[#EFECE6] pt-3.5">
                          {/* Custom Sizes / Variants */}
                          <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold tracking-wide text-[#6B574B] uppercase">
                                Sizes / Portions (Optional)
                              </span>
                              {variantsDraft.length < MAX_OPTIONS_PER_GROUP && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setVariantsDraft((prev) => [
                                      ...prev,
                                      {
                                        id: `var-${Date.now()}-${prev.length}`,
                                        label: '',
                                        priceDelta: prev.length === 0 ? '0' : '40',
                                      },
                                    ])
                                  }
                                  className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#FAF7F2] px-2.5 text-[11px] font-semibold text-[#D9531E] hover:bg-[#FDF3EF] cursor-pointer"
                                >
                                  <Plus className="h-3 w-3" />
                                  Add Size
                                </button>
                              )}
                            </div>

                            {variantsDraft.length > 0 && (
                              <input
                                type="text"
                                maxLength={32}
                                value={variantTitleDraft}
                                onChange={(e) => setVariantTitleDraft(e.target.value)}
                                placeholder="Section title (e.g., Choose Size)"
                                className="h-9 w-full rounded-lg border border-[#EFECE6] bg-[#FAF7F2] px-3 text-xs font-semibold text-[#1E1611] focus:border-[#D9531E] focus:bg-[#FFFFFF] focus:outline-none"
                              />
                            )}

                            {variantsDraft.length === 0 ? (
                              <p className="text-[11px] text-[#877367]">
                                No size variants — dish sells at single base price.
                              </p>
                            ) : (
                              <div className="space-y-2">
                                {variantsDraft.map((v, idx) => (
                                  <div key={v.id} className="flex items-center gap-2">
                                    <input
                                      type="text"
                                      maxLength={40}
                                      value={v.label}
                                      onChange={(e) =>
                                        setVariantsDraft((prev) =>
                                          prev.map((row, i) =>
                                            i === idx ? { ...row, label: e.target.value } : row
                                          )
                                        )
                                      }
                                      placeholder="e.g., Regular · 350 ml"
                                      className="h-10 min-w-0 flex-1 rounded-lg border border-[#DDD4C7] bg-[#FFFFFF] px-3 text-xs text-[#1E1611] focus:border-[#D9531E] focus:outline-none"
                                    />
                                    <div className="relative w-24 shrink-0">
                                      <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-[#877367]">
                                        +₹
                                      </span>
                                      <input
                                        type="number"
                                        min={0}
                                        max={5000}
                                        value={v.priceDelta}
                                        onChange={(e) =>
                                          setVariantsDraft((prev) =>
                                            prev.map((row, i) =>
                                              i === idx
                                                ? { ...row, priceDelta: e.target.value }
                                                : row
                                            )
                                          )
                                        }
                                        aria-label="Extra price in rupees"
                                        className="h-10 w-full rounded-lg border border-[#DDD4C7] bg-[#FFFFFF] pl-7 pr-2 font-mono-num text-xs text-[#1E1611] focus:border-[#D9531E] focus:outline-none"
                                      />
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setVariantsDraft((prev) => prev.filter((_, i) => i !== idx))
                                      }
                                      aria-label="Remove size"
                                      className="flex h-10 w-9 shrink-0 items-center justify-center rounded-lg text-[#877367] hover:bg-[#FEE2E2] hover:text-[#B91C1C] cursor-pointer"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Custom Add-ons */}
                          <div className="space-y-2 border-t border-[#EFECE6] pt-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-bold tracking-wide text-[#6B574B] uppercase">
                                Optional Add-ons
                              </span>
                              {addonsDraft.length < MAX_OPTIONS_PER_GROUP && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setAddonsDraft((prev) => [
                                      ...prev,
                                      {
                                        id: `addon-${Date.now()}-${prev.length}`,
                                        label: '',
                                        priceDelta: '25',
                                      },
                                    ])
                                  }
                                  className="inline-flex h-8 items-center gap-1 rounded-lg bg-[#FAF7F2] px-2.5 text-[11px] font-semibold text-[#D9531E] hover:bg-[#FDF3EF] cursor-pointer"
                                >
                                  <Plus className="h-3 w-3" />
                                  Add Extra
                                </button>
                              )}
                            </div>

                            {addonsDraft.length === 0 ? (
                              <p className="text-[11px] text-[#877367]">
                                No paid add-ons for this dish.
                              </p>
                            ) : (
                              <div className="space-y-2">
                                {addonsDraft.map((a, idx) => (
                                  <div key={a.id} className="flex items-center gap-2">
                                    <input
                                      type="text"
                                      maxLength={40}
                                      value={a.label}
                                      onChange={(e) =>
                                        setAddonsDraft((prev) =>
                                          prev.map((row, i) =>
                                            i === idx ? { ...row, label: e.target.value } : row
                                          )
                                        )
                                      }
                                      placeholder="e.g., Extra Mozzarella"
                                      className="h-10 min-w-0 flex-1 rounded-lg border border-[#DDD4C7] bg-[#FFFFFF] px-3 text-xs text-[#1E1611] focus:border-[#D9531E] focus:outline-none"
                                    />
                                    <div className="relative w-24 shrink-0">
                                      <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-[11px] font-semibold text-[#877367]">
                                        +₹
                                      </span>
                                      <input
                                        type="number"
                                        min={0}
                                        max={2000}
                                        value={a.priceDelta}
                                        onChange={(e) =>
                                          setAddonsDraft((prev) =>
                                            prev.map((row, i) =>
                                              i === idx
                                                ? { ...row, priceDelta: e.target.value }
                                                : row
                                            )
                                          )
                                        }
                                        aria-label="Add-on price in rupees"
                                        className="h-10 w-full rounded-lg border border-[#DDD4C7] bg-[#FFFFFF] pl-7 pr-2 font-mono-num text-xs text-[#1E1611] focus:border-[#D9531E] focus:outline-none"
                                      />
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setAddonsDraft((prev) => prev.filter((_, i) => i !== idx))
                                      }
                                      aria-label="Remove add-on"
                                      className="flex h-10 w-9 shrink-0 items-center justify-center rounded-lg text-[#877367] hover:bg-[#FEE2E2] hover:text-[#B91C1C] cursor-pointer"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </section>
              </div>
            </form>

            {/* Pinned Sticky Footer */}
            <div className="flex shrink-0 items-center gap-2.5 border-t border-[#EFECE6] bg-[#FFFFFF] px-5 py-4">
              <button
                type="button"
                onClick={onClose}
                className="inline-flex h-11 items-center justify-center rounded-xl border border-[#DDD4C7] bg-[#FAF7F2] px-4 text-xs font-semibold text-[#1E1611] hover:bg-[#F2ECE3] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                form="admin-dish-form"
                disabled={isCompressing}
                className="inline-flex h-11 flex-1 items-center justify-center rounded-xl bg-[#D9531E] px-5 text-sm font-semibold text-[#FFFFFF] transition-colors hover:bg-[#BE4516] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
              >
                {editingItem ? 'Update Dish Live' : 'Save Dish to Live Menu'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
