"use client";

import { useCallback } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { CATEGORY_IMAGES, CATEGORY_LABELS } from "./categoryImages";
import styles from "./CategoryGrid.module.css";
import { categoryOptions } from "@/constants/options-preset";

interface CategoryGridProps {
  onCategorySelect: (categoryId: string) => void;
  categories?: string[];
}

export default function CategoryGrid({ onCategorySelect, categories }: CategoryGridProps) {
  const handleCategoryClick = useCallback(
    (categoryId: string) => {
      onCategorySelect(categoryId);
    },
    [onCategorySelect]
  );

  // Validate and filter categories to only include valid predefined ones
  const validCategoryIds = categoryOptions.map(opt => opt.id.toLowerCase());
  const validCategories = categories && categories.length > 0
    ? Array.from(new Set(categories))
        .map(rawId => rawId.trim())
        .filter(categoryId => {
          // Check if it's a valid category (case-insensitive)
          return validCategoryIds.includes(categoryId.toLowerCase()) ||
                 categoryOptions.some(opt => opt.label.toLowerCase() === categoryId.toLowerCase());
        })
    : [];

  // Build grid items based on validated categories or show all defaults
  const gridItems =
    validCategories.length > 0
      ? validCategories.map((categoryId) => {

        const imageUrl = CATEGORY_IMAGES[categoryId];
        const label =
          CATEGORY_LABELS[categoryId] ||
          // Try to find a matching option by id (case-sensitive) or label (case-insensitive)
          categoryOptions.find(
            (opt) =>
              opt.id === categoryId ||
              opt.label.toLowerCase() === categoryId.toLowerCase()
          )?.label ||
          categoryId;

        return { id: categoryId, label, imageUrl };
      })
      : categoryOptions.map((option) => {
        const categoryId = option.id;
        const imageUrl = CATEGORY_IMAGES[categoryId];
        const label = CATEGORY_LABELS[categoryId] || option.label || categoryId;
        return { id: categoryId, label, imageUrl };
      });

  return (
    <div className={styles.gridContainer}>
      {gridItems.map((item, index) => {
        const { id: categoryId, label, imageUrl } = item;
        return (
          <motion.div
            key={categoryId}
            className={styles.categoryCard}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.05 }}
            onClick={() => handleCategoryClick(categoryId)}
          >
            <div className={styles.imageContainer}>
              {imageUrl ? (
                <Image
                  src={imageUrl}
                  alt={label}
                  fill
                  sizes="(max-width: 600px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className={styles.categoryImage}
                  unoptimized={typeof imageUrl === 'string' && imageUrl.startsWith("http")}
                />
              ) : (
                <div className={styles.placeholderImage}>
                  <span>{label}</span>
                </div>
              )}
            </div>
            <div className={styles.categoryLabel}>{label}</div>
          </motion.div>
        );
      })}
    </div>
  );
}

