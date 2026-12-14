import { Link } from 'react-router-dom'
import { useLocale } from '../../context/LocaleContext'
export default function EmptyState({ icon: Icon, title, text, action, link = '/shop' }) {
  const { t } = useLocale()
  return <div className="empty-state">{Icon && <Icon size={38}/>}<h2>{title}</h2><p>{text}</p><Link className="button button-dark" to={link}>{action || t('continueShopping')}</Link></div>
}
