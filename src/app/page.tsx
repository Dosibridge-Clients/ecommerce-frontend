import Header from '@/components/Header';
import HeroSection from '@/components/HeroSection';
import PromoBanner from '@/components/PromoBanner';
import Categories from '@/components/Categories';
import FlashSale from '@/components/FlashSale';
import JustForYou from '@/components/JustForYou';
import Footer from '@/components/Footer';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'https://ecommerce-backend-tau-lemon.vercel.app/api';

// Fetch both in parallel on the server — zero client-side waterfalls
async function getHomeData() {
  try {
    const [productsRes, categoriesRes, heroSlidesRes, allProductsRes] = await Promise.all([
      fetch(`${API_URL}/products/`, { next: { revalidate: 0 } }),
      fetch(`${API_URL}/products/categories/`, { next: { revalidate: 0 } }),
      fetch(`${API_URL}/products/hero-slides/`, { next: { revalidate: 0 } }),
      fetch(`${API_URL}/products/?page_size=1000`, { next: { revalidate: 0 } })
    ]);

    const productsData = await productsRes.json();
    const categoriesData = await categoriesRes.json();
    const allProductsData = await allProductsRes.json().catch(() => ({}));

    const products = Array.isArray(productsData)
      ? productsData
      : productsData?.results || productsData?.value || [];

    const allProducts = Array.isArray(allProductsData)
      ? allProductsData
      : allProductsData?.results || allProductsData?.value || [];

    const categoriesWithProducts = new Set(allProducts.map((p: any) => p.category?.id).filter(Boolean));

    const rawCategories = Array.isArray(categoriesData)
      ? categoriesData
      : categoriesData?.results || categoriesData?.value || [];

    const categories = rawCategories.filter((c: any) => categoriesWithProducts.has(c.id));

    const heroSlidesData = await heroSlidesRes.json().catch(() => []);
    
    const heroSlides = Array.isArray(heroSlidesData)
      ? heroSlidesData
      : heroSlidesData?.results || heroSlidesData?.value || [];

    const productsHasMore = !!productsData?.next || products.length >= 10;
    return { products, categories, productsHasMore, heroSlides };
  } catch {
    return { products: [], categories: [], productsHasMore: false, heroSlides: [] };
  }
}

export default async function Home() {
  const { products, categories, productsHasMore, heroSlides } = await getHomeData();

  return (
    <main className="min-h-screen bg-[#f5f5f5]">
      <Header />
      <HeroSection slides={heroSlides} />
      <Categories categories={categories} />
      <FlashSale products={products} />
      <JustForYou products={products} hasMoreInitial={productsHasMore} />
      <Footer />
    </main>
  );
}
