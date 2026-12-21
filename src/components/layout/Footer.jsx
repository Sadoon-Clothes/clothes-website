import { useState } from 'react'
import { Camera, Share2, Bookmark } from 'lucide-react'
import { Link } from 'react-router-dom'
import { storeData } from '../../services/storeService'
import { useLocale } from '../../context/LocaleContext'

export default function Footer() {
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const { locale, t } = useLocale()
  const localeLabel = (english, arabic) => locale === 'ar' ? arabic : english
  const submit = (event) => { event.preventDefault(); if (email) setSent(true) }
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div><Link className="brand footer-brand" to="/"><img className="brand-logo" src="/images/logo.jpg" alt="" /><span>{storeData.store.storeName}</span></Link><p>{t('footerDescription')}</p></div>
        <div><h3>{localeLabel('Explore','استكشف')}</h3><Link to="/shop">{t('newArrivals')}</Link><Link to="/shop">{t('bestSellers')}</Link><Link to="/categories">{t('shopCategory')}</Link><Link to="/deals">{t('offers')}</Link></div>
        <div><h3>{localeLabel('Help','المساعدة')}</h3><Link to="/wishlist">{t('wishlistTitle')}</Link><Link to="/categories">{t('categories')}</Link></div>
        <div><h3>{t('newsletter')}</h3><p>{t('newsletterText')}</p>
          {sent ? <div className="newsletter-success">{localeLabel('Thank you for subscribing.', 'شكراً لاشتراكك.')}</div> : <form className="newsletter" onSubmit={submit}><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t('emailAddress')} aria-label={t('emailAddress')}/><button type="submit">{t('subscribe')}</button></form>}
          <div className="socials"><a href={storeData.store.socialLinks.instagram} aria-label={t('instagram')}><Camera size={18}/></a><a href={storeData.store.socialLinks.facebook} aria-label={t('facebook')}><Share2 size={18}/></a><a href={storeData.store.socialLinks.pinterest} aria-label={t('pinterest')}><Bookmark size={18}/></a></div>
        </div>
      </div>
      <div className="container footer-bottom"><span>© 2026 {storeData.store.storeName}. {t('allRights')}</span><span><Link to="/privacy">{t('privacy')}</Link> · {t('terms')} · {t('accessibility')}</span></div>
    </footer>
  )
}
