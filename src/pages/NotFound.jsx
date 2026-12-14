import { Link } from 'react-router-dom'
import { useLocale } from '../context/LocaleContext'
export default function NotFound() {
  const { t } = useLocale()
  return <main className="container not-found"><p className="eyebrow">404</p><h1>{t('pageNotFound')}</h1><p>{t('notFoundText')}</p><Link className="button button-dark" to="/">{t('backHome')}</Link></main>
}
