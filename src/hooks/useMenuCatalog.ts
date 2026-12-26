import { useCallback, useEffect, useState } from "react";
import { MENU_CATEGORIES, type Dish, type MenuCategory } from "../data/menuData";
import {
  fetchPublicGallery,
  fetchPublicMenu,
  type ApiGalleryPhoto,
} from "../services/api";

export function useMenuCatalog() {
  const [categories, setCategories] = useState<MenuCategory[]>(MENU_CATEGORIES);
  const [foods, setFoods] = useState<Dish[]>(() =>
    MENU_CATEGORIES.flatMap((c) => c.dishes)
  );
  const [galleryPhotos, setGalleryPhotos] = useState<ApiGalleryPhoto[] | undefined>(
    undefined
  );
  const [isLiveLoaded, setIsLiveLoaded] = useState(false);

  const refreshCatalog = useCallback(async () => {
    try {
      const [menuRes, galleryRes] = await Promise.all([
        fetchPublicMenu().catch(() => null),
        fetchPublicGallery().catch(() => null),
      ]);

      if (menuRes && Array.isArray(menuRes.categories) && menuRes.categories.length > 0) {
        setCategories(menuRes.categories as MenuCategory[]);
        setFoods(menuRes.foods as Dish[]);
        setIsLiveLoaded(true);
      }

      if (galleryRes && Array.isArray(galleryRes.photos)) {
        setGalleryPhotos(galleryRes.photos);
      }
    } catch {
      // Keep bundled fallback catalog gracefully if backend is unavailable
    }
  }, []);

  useEffect(() => {
    refreshCatalog();
  }, [refreshCatalog]);

  return { categories, foods, galleryPhotos, isLiveLoaded, refreshCatalog };
}
