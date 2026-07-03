export let cachedCategoriesPromise: Promise<any[]> | null = null;

export async function fetchActiveCategories() {
  if (cachedCategoriesPromise) {
    return cachedCategoriesPromise;
  }
  
  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://ecommerce-backend-tau-lemon.vercel.app/api';
  
  cachedCategoriesPromise = Promise.all([
    fetch(`${API_URL}/products/categories/`).then(res => res.json()),
    fetch(`${API_URL}/products/?page_size=1000`).then(res => res.json()).catch(() => ({})),
  ]).then(([categoriesData, allProductsData]) => {
    const rawCategories = Array.isArray(categoriesData) 
      ? categoriesData 
      : (categoriesData?.results || categoriesData?.value || []);
      
    const allProducts = Array.isArray(allProductsData) 
      ? allProductsData 
      : (allProductsData?.results || allProductsData?.value || []);
    
    const categoriesWithProducts = new Set(allProducts.map((p: any) => p.category?.id).filter(Boolean));
    return rawCategories.filter((c: any) => categoriesWithProducts.has(c.id));
  }).catch((err) => {
    cachedCategoriesPromise = null;
    console.error("Error fetching active categories", err);
    return [];
  });
  
  return cachedCategoriesPromise;
}
