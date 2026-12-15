/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useEffect, useLayoutEffect, useState } from 'react'

const LocaleContext = createContext(null)
const translations = {
  ar: {
    newIn:'الجديد', men:'رجالي', kids:'أطفال', sale:'التخفيضات', subcategories:'فئات',
    search:'ابحث', wishlist:'قائمة الأمنيات', shopNow:'تسوق الآن',
    newSeason:'الموسم الجديد', viewAll:'عرض الكل', featured:'المجموعات المختارة', shopCategory:'تسوّق حسب القسم',
    newArrivals:'وصل حديثاً', bestSellers:'الأكثر مبيعاً', seasonal:'تشكيلة الموسم', offers:'العروض الخاصة',
    editorialEyebrow:'حملة سعدون', editorialTitle:'دفء وأناقة كل يوم.', editorialText:'جلاليب ودفايات بخامات مريحة، مختارة لك ولأطفالك لتناسب الأيام الباردة.',
    discover:'اكتشف التشكيلة', newsletter:'النشرة البريدية', newsletterText:'ملحوظات خاصة وعروض مختارة.',
    subscribe:'اشترك', filters:'الفلاتر', clear:'مسح الكل', sort:'ترتيب حسب', pieces:'قطعة',
    size:'المقاس', color:'اللون', price:'السعر', brand:'الماركة', availability:'التوفر', inStock:'متوفر',
    onSale:'في التخفيضات', rating:'التقييم', searchProduct:'اسم المنتج', sizeGuide:'دليل المقاسات',
    details:'التفاصيل', reviews:'آراء العملاء', related:'قد يعجبك أيضاً',
    products:'منتجات',
    limitedTime:'لفترة محدودة', specialOffers:'عروض خاصة', selectedOffers:'اختيارات مميزة بأسعار رائعة',
    viewAllProducts:'عرض كل المنتجات', collection:'التشكيلة', categories:'الأقسام', shop:'تسوّق',
    noResults:'لم نعثر على منتجات', noResultsText:'جرّب إزالة أحد الفلاتر أو البحث عن منتج آخر.',
    viewProducts:'عرض المنتجات', featuredSort:'مميز', newestSort:'الأحدث', lowToHigh:'السعر: من الأقل للأعلى',
    highToLow:'السعر: من الأعلى للأقل', highestRated:'الأعلى تقييماً', bestSellingSort:'الأكثر مبيعاً',
    remove:'إزالة', emptyWishlist:'قائمة أمنياتك فارغة',
    emptyWishlistText:'احفظ القطع التي تعجبك لتجدها هنا.', savedItems:'القطع المحفوظة',
    continueShopping:'متابعة التسوق',
    wishlistTitle:'قائمة الأمنيات', pageNotFound:'الصفحة غير موجودة',
    notFoundText:'ربما انتقلت الصفحة أو لم تعد متاحة.', backHome:'العودة للرئيسية',
    productNotFound:'المنتج غير موجود', returnShop:'العودة للتسوق', home:'الصفحة الرئيسية',
    newLabel:'جديد', switchToEnglish:'التبديل إلى الإنجليزية', switchToArabic:'التبديل إلى العربية', colorLabel:'اللون',
    detailsTitle:'التفاصيل', relatedTitle:'قطع قد تعجبك', reviewCount:'تقييم',
    firstReview:'كن أول من يقيّم هذا المنتج.', collectionLabel:'مجموعة',
    navMain:'القائمة الرئيسية', close:'إغلاق القائمة',
    privacy:'الخصوصية', terms:'الشروط', accessibility:'إمكانية الوصول',
    footerDescription:'جلاليب رجالي وملابس شتوية مريحة لك ولأطفالك، مختارة بعناية من سعدون.',
    allRights:'جميع الحقوق محفوظة',
    removeWishlist:'إزالة من قائمة الأمنيات', saveWishlist:'أضف إلى قائمة الأمنيات',
    categoryNotFound:'القسم غير موجود',
    material:'الخامة', fit:'القصة', length:'الطول', care:'العناية', dimensions:'الأبعاد', closure:'الإغلاق',
    openMenu:'فتح القائمة', searchProducts:'ابحث عن المنتجات', wishListLabel:'قائمة الأمنيات',
    showBanner:'عرض الشريحة',
    instagram:'إنستغرام', facebook:'فيسبوك', pinterest:'بينترست', emailAddress:'البريد الإلكتروني',
  },
  en: {
    newIn:'New In', men:'Men', kids:'Kids', sale:'Sale', subcategories:'subcategories',
    search:'Search', wishlist:'Wishlist', shopNow:'Shop Now',
    newSeason:'New Season', viewAll:'View all', featured:'Featured Collections', shopCategory:'Shop by Category',
    newArrivals:'New Arrivals', bestSellers:'Best Sellers', seasonal:'Seasonal Collection', offers:'Special Offers',
    editorialEyebrow:'The Sadoon edit', editorialTitle:'Warmth for every day.', editorialText:"Comfortable galabeyas and winter layers for you and your little ones, chosen for the colder days.",
    discover:'Discover the edit', newsletter:'Newsletter', newsletterText:'Private offers and thoughtful notes.',
    subscribe:'Subscribe', filters:'Filters', clear:'Clear all', sort:'Sort by', pieces:'pieces',
    size:'Size', color:'Color', price:'Price', brand:'Brand', availability:'Availability', inStock:'In stock',
    onSale:'On sale', rating:'Rating', searchProduct:'Product name', sizeGuide:'Size guide',
    details:'Details', reviews:'Customer reviews', related:'You may also like',
    products:'products',
    limitedTime:'Limited time', specialOffers:'Special offers', selectedOffers:'Selected favorites, considered prices.',
    viewAllProducts:'View all products', collection:'Collection', categories:'Categories', shop:'Shop',
    noResults:'No products found', noResultsText:'Try removing a filter or searching for another style.',
    viewProducts:'View products', featuredSort:'Featured', newestSort:'Newest', lowToHigh:'Price: Low to High',
    highToLow:'Price: High to Low', highestRated:'Highest Rated', bestSellingSort:'Best Selling',
    remove:'Remove', emptyWishlist:'Your wishlist is empty',
    emptyWishlistText:'Save pieces you love and find them here.', savedItems:'Saved pieces',
    continueShopping:'Continue shopping',
    wishlistTitle:'Wishlist', pageNotFound:'Page not found',
    notFoundText:'The page you are looking for may have moved or no longer exists.', backHome:'Back to home',
    productNotFound:'Product not found', returnShop:'Return to shop', home:'Home',
    newLabel:'New', switchToEnglish:'Switch to English', switchToArabic:'Switch to Arabic', colorLabel:'Color',
    detailsTitle:'Details', relatedTitle:'Related pieces', reviewCount:'reviews',
    firstReview:'Be the first to review this product.', collectionLabel:'Collection',
    navMain:'Main navigation', close:'Close menu',
    privacy:'Privacy', terms:'Terms', accessibility:'Accessibility',
    footerDescription:"Men's galabeyas and comfortable winter essentials for you and your kids, thoughtfully selected by Sadoon.",
    allRights:'All rights reserved',
    removeWishlist:'Remove from wishlist', saveWishlist:'Add to wishlist',
    categoryNotFound:'Category not found',
    openMenu:'Open menu', searchProducts:'Search products', wishListLabel:'Wishlist',
    showBanner:'Show slide',
    instagram:'Instagram', facebook:'Facebook', pinterest:'Pinterest', emailAddress:'Email address',
    material:'Material', fit:'Fit', length:'Length', care:'Care', dimensions:'Dimensions', closure:'Closure',
  }
}

export function LocaleProvider({ children }) {
  const [locale, setLocale] = useState(() => localStorage.getItem('nova-locale') === 'en' ? 'en' : 'ar')
  useLayoutEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = locale === 'ar' ? 'rtl' : 'ltr'
  }, [locale])
  useEffect(() => {
    localStorage.setItem('nova-locale', locale)
  }, [locale])
  const t = (key) => {
    return translations[locale][key] || key
  }
  return <LocaleContext.Provider value={{ locale, setLocale, t }}>{children}</LocaleContext.Provider>
}
export const useLocale = () => useContext(LocaleContext)
