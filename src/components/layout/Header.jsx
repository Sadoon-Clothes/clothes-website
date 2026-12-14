import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Heart, Menu, Moon, Search, Sun, X } from 'lucide-react'
import { useShop } from '../../context/ShopContext'
import { useTheme } from '../../context/ThemeContext'
import { getLocalizedContent, storeData } from '../../services/storeService'
import { useLocale } from '../../context/LocaleContext'

export default function Header() {
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [mega, setMega] = useState(null)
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
  }
  return (
    <header className="header">
      <div className="announcement">{locale === 'ar' ? 'جلاليب ودفايات شتوية للرجال والأطفال' : "Men's galabeyas and winter wear for kids"}</div>
      <div className="header-main container">
        <button className="icon-button mobile-menu-button" aria-label={t('openMenu')} onClick={() => setOpen(true)}><Menu size={21}/></button>
        <Link className="brand" to="/" aria-label={`${storeData.store.storeName} home`}>
          <span className="brand-mark">{storeData.store.logo}</span><span>{storeData.store.storeName}</span>
        </Link>
        <form className="header-search" onSubmit={submitSearch}>
          <Search size={17}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('search')} aria-label={t('searchProducts')}/>
        </form>
        <div className="header-actions">
          <button className="language-button" onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')} aria-label={t(locale === 'ar' ? 'switchToEnglish' : 'switchToArabic')} title={t(locale === 'ar' ? 'switchToEnglish' : 'switchToArabic')}>{locale === 'ar' ? 'EN' : 'عربي'}</button>
          <button className="icon-button" aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} mode`} onClick={() => setTheme(theme === 'light' ? 'dark' : 'light')}>
            {theme === 'light' ? <Moon size={19}/> : <Sun size={19}/>}
          </button>
          <Link className="icon-button" to="/wishlist" aria-label={t('wishListLabel')}><Heart size={19}/>{wishlist.length > 0 && <span className="badge">{wishlist.length}</span>}</Link>
        </div>
      </div>
      <div className="subnav-wrap">
        <nav className="subnav container" aria-label={t('navMain')}>
          <button className="subnav-menu" onClick={() => setOpen(true)}><Menu size={16}/> {locale === 'ar' ? 'جميع الأقسام' : 'All'}</button>
          <NavLink to="/" end>{t('home')}</NavLink>
          <NavLink to="/shop?sort=newest">{t('newIn')}</NavLink>
          {categories.slice(0, 2).map((category) => <NavLink key={category.id} to={`/category/${category.slug}`}>{categoryName(category)}</NavLink>)}
          <NavLink to="/categories">{t('categories')}</NavLink>
          <NavLink className="sale-link" to="/deals">{t('sale')}</NavLink>
        </nav>
      </div>
      {mega && <div className="mega-menu" onMouseEnter={() => setMega(mega)} onMouseLeave={() => setMega(null)}>
        <div className="container mega-grid">
          <div><p className="eyebrow">{t(mega)}</p><h3>{locale === 'ar' ? 'تسوقي التشكيلة' : 'Shop the collection'}</h3></div>
          <div><strong>{locale === 'ar' ? 'الأكثر رواجاً' : 'Popular'}</strong><Link to="/shop?sort=newest">{t('newArrivals')}</Link><Link to="/shop?sort=best-selling">{t('bestSellers')}</Link><Link to="/deals">{t('sale')}</Link></div>
          <Link className="mega-image" to={`/category/${mega}`}><img src={storeData.categories.find((item) => item.slug === mega)?.image} alt={t(mega)}/><span>{t('shopNow')}</span></Link>
        </div>
      </div>}
      {open && <div className="mobile-drawer" role="dialog" aria-modal="true">
        <div className="drawer-head"><span className="brand"><span className="brand-mark">{storeData.store.logo}</span>{storeData.store.storeName}</span><button className="icon-button" onClick={() => setOpen(false)} aria-label={t('close')}><X/></button></div>
        <form className="mobile-search" onSubmit={submitSearch}><Search size={18}/><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t('search')}/></form>
        <nav>
          <Link to="/" onClick={() => setOpen(false)}>{t('home')}</Link>
          <Link to="/shop?sort=newest" onClick={() => setOpen(false)}>{t('newIn')}</Link>
          <Link to="/categories" onClick={() => setOpen(false)}>{t('categories')}</Link>
          {categories.map((category) => <Link key={category.id} to={`/category/${category.slug}`} onClick={() => setOpen(false)}>{categoryName(category)}</Link>)}
          <Link className="sale-link" to="/deals" onClick={() => setOpen(false)}>{t('sale')}</Link>
          <Link to="/wishlist" onClick={() => setOpen(false)}>{t('wishlistTitle')}</Link>
        </nav>
      </div>}
    </header>
  )
}
