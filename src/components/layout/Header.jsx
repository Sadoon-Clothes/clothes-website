import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { ChevronDown, Heart, Menu, Moon, Search, Sun, X } from 'lucide-react'
import { useShop } from '../../context/ShopContext'
import { useTheme } from '../../context/ThemeContext'
import { getLocalizedContent, storeData } from '../../services/storeService'
import { useLocale } from '../../context/LocaleContext'

export default function Header() {
  const [open, setOpen] = useState(false)
  const [categoriesOpen, setCategoriesOpen] = useState(false)
  const [query, setQuery] = useState('')
  const { locale, setLocale, t } = useLocale()
  const { wishlist } = useShop()
  const { theme, setTheme } = useTheme()
  const navigate = useNavigate()
  const categories = storeData.categories.filter((category) =>
    category
    && typeof category.name === 'string'
    && category.name.trim()
    && typeof category.slug === 'string'
    && category.slug.trim(),
  )
  const categoryName = (category) =>
    getLocalizedContent('categories', category.slug, locale).name || category.name
  const submitSearch = (event) => {
    event.preventDefault()
    navigate(`/shop${query.trim() ? `?search=${encodeURIComponent(query.trim())}` : ''}`)
    setOpen(false)
    setCategoriesOpen(false)
  }
  const closeMenu = () => {
    setOpen(false)
    setCategoriesOpen(false)
  }

  return (
    <header className="header">
      <div className="announcement">
        <span>{locale === 'ar' ? 'توصيل لكل المحافظات و يوجد توصيل دولي' : 'Delivery across Egypt and International'}</span>
        <span className="announcement-divider" aria-hidden="true">•</span>
        <span>{locale === 'ar' ? 'ملابس مريحة لكل يوم' : 'Comfort for every day'}</span>
      </div>
      <div className="header-main container">
        <button className="icon-button mobile-menu-button" aria-label={t('openMenu')} onClick={() => setOpen(true)}>
          <Menu size={21}/>
        </button>
        <Link className="brand" to="/" aria-label={`${storeData.store.storeName} home`}>
          <img className="brand-logo" src="/images/logo.jpg" alt="" />
          <span>{storeData.store.storeName}</span>
        </Link>
        <form className="header-search" onSubmit={submitSearch} role="search">
          <Search size={18}/>
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('search')} aria-label={t('searchProducts')}/>
          <button type="submit" aria-label={t('searchProducts')}>{locale === 'ar' ? 'ابحث' : 'Search'}</button>
        </form>
        <div className="header-actions">
          <button className="language-button" onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')} aria-label={t(locale === 'ar' ? 'switchToEnglish' : 'switchToArabic')} title={t(locale === 'ar' ? 'switchToEnglish' : 'switchToArabic')}>
            {locale === 'ar' ? 'EN' : 'عربي'}
          </button>
          <button className="icon-button" aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
            {theme === 'light' ? <Moon size={19}/> : <Sun size={19}/>}
          </button>
          <Link className="icon-button wishlist-header" to="/wishlist" aria-label={t('wishListLabel')}>
            <Heart size={19}/>
            <span className="wishlist-label">{locale === 'ar' ? 'المفضلة' : 'Saved'}</span>
            {wishlist.length > 0 && <span className="badge">{wishlist.length}</span>}
          </Link>
        </div>
      </div>
      <div className="subnav-wrap">
        <nav className="subnav container" aria-label={t('navMain')}>
          <button className="subnav-menu" onClick={() => setCategoriesOpen((value) => !value)} aria-expanded={categoriesOpen}>
            <Menu size={16}/>{locale === 'ar' ? 'جميع الأقسام' : 'All categories'}<ChevronDown size={14}/>
          </button>
          <NavLink to="/" end>{t('home')}</NavLink>
          <NavLink to="/shop?sort=newest">{t('newIn')}</NavLink>
          {categories.slice(0, 3).map((category) => <NavLink key={category.id} to={`/category/${category.slug}`}>{categoryName(category)}</NavLink>)}
          <NavLink to="/categories">{t('categories')}</NavLink>
          <NavLink className="sale-link" to="/deals">{t('sale')}</NavLink>
        </nav>
        {categoriesOpen && <div className="category-directory" role="dialog" aria-label={t('categories')}>
          <div className="category-directory-head">
            <div>
              <span className="eyebrow">{locale === 'ar' ? 'اختار إطلالتك' : 'Find your style'}</span>
              <h2>{locale === 'ar' ? 'تسوق حسب القسم' : 'Shop by category'}</h2>
            </div>
            <button className="icon-button" onClick={() => setCategoriesOpen(false)} aria-label={t('close')}><X size={19}/></button>
          </div>
          <div className="category-directory-grid">
            {categories.map((category) => {
              const name = categoryName(category)
              const count = storeData.products.filter((product) => product.categoryId === category.id).length
              return <Link key={category.id} to={`/category/${category.slug}`} onClick={closeMenu}>
                <span className="category-directory-image">
                  {category.image ? <img src={category.image} alt=""/> : <span>{name.slice(0, 1)}</span>}
                </span>
                <span><strong>{name}</strong><small>{count} {t('products')}</small></span>
              </Link>
            })}
            <Link className="category-directory-all" to="/categories" onClick={closeMenu}>
              <span className="category-directory-image all-categories-image"><Menu size={20}/></span>
              <span><strong>{t('categories')}</strong><small>{locale === 'ar' ? 'عرض كل الأقسام' : 'View all categories'}</small></span>
            </Link>
          </div>
        </div>}
      </div>
      {open && <>
        <button className="drawer-backdrop" aria-label={t('close')} onClick={closeMenu}/>
        <div className="mobile-drawer" role="dialog" aria-modal="true" aria-label={t('navMain')}>
          <div className="drawer-head">
            <Link className="brand" to="/" onClick={closeMenu}><img className="brand-logo" src="/images/logo.jpg" alt="" />{storeData.store.storeName}</Link>
            <button className="icon-button" onClick={closeMenu} aria-label={t('close')}><X/></button>
          </div>
          <form className="mobile-search" onSubmit={submitSearch} role="search">
            <Search size={18}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('search')}/>
          </form>
          <nav>
            <Link to="/" onClick={closeMenu}>{t('home')}</Link>
            <Link to="/shop?sort=newest" onClick={closeMenu}>{t('newIn')}</Link>
            <Link to="/categories" onClick={closeMenu}>{t('categories')}</Link>
            {categories.map((category) => <Link key={category.id} to={`/category/${category.slug}`} onClick={closeMenu}>{categoryName(category)}</Link>)}
            <Link className="sale-link" to="/deals" onClick={closeMenu}>{t('sale')}</Link>
            <Link to="/wishlist" onClick={closeMenu}>{t('wishlistTitle')} {wishlist.length > 0 && `(${wishlist.length})`}</Link>
          </nav>
        </div>
      </>}
    </header>
  )
}
