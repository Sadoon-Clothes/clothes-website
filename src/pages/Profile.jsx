import { useEffect, useRef, useState } from 'react'
import { Heart, LogOut, UserRound } from 'lucide-react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useLocale } from '../context/LocaleContext'
import { useShop } from '../context/ShopContext'
import { storeData } from '../services/storeService'

const emptyForm = { firstName: '', lastName: '', email: '', phone: '', password: '', gender: 'male' }

const authErrors = {
  account_not_found: 'accountNotFound',
  email_exists: 'emailExists',
  email_invalid: 'emailInvalid',
  invalid_credentials: 'invalidCredentials',
  name_required: 'nameRequired',
  password_too_short: 'passwordTooShort',
}

export default function Profile() {
  const { user, register, signIn, updateProfile, signOut } = useAuth()
  const { toggleWishlist } = useShop()
  const { t } = useLocale()
  const location = useLocation()
  const navigate = useNavigate()
  const handledFavorite = useRef(false)
  const [mode, setMode] = useState('signIn')
  const [form, setForm] = useState(() => user ? { ...emptyForm, ...user } : emptyForm)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const userEmail = user?.email

  useEffect(() => {
    if (!userEmail) {
      handledFavorite.current = false
      return
    }
    const productId = location.state?.wishlistProductId
    if (productId && !handledFavorite.current) {
      handledFavorite.current = true
      const product = storeData.products.find((item) => item.id === productId)
      if (product) toggleWishlist(product)
      navigate(location.state.returnTo || '/wishlist', { replace: true, state: null })
    }
  }, [userEmail, location.state, navigate, toggleWishlist])

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }))
    setError('')
    setMessage('')
  }

  const submitAuth = async (event) => {
    event.preventDefault()
    setError('')
    try {
      const signedInUser = mode === 'register' ? await register(form) : await signIn(form)
      setForm({ ...emptyForm, ...signedInUser })
      if (!location.state?.wishlistProductId) {
        navigate(location.state?.returnTo || '/profile', { replace: true, state: null })
      }
    } catch (authError) {
      setError(authErrors[authError.message] || 'authError')
    }
  }

  const saveProfile = (event) => {
    event.preventDefault()
    setError('')
    setMessage('')
    try {
      setForm({ ...emptyForm, ...updateProfile(form) })
      setMessage(t('profileSaved'))
    } catch (profileError) {
      setError(authErrors[profileError.message] || 'authError')
    }
  }

  if (!user) {
    return <main className="container profile-page"><div className="profile-heading"><p className="eyebrow">{t('account')}</p><h1>{mode === 'register' ? t('createAccount') : t('signIn')}</h1></div><section className="account-auth">
      <p className="account-local-note">{t('localAccountNote')}</p>
      <div className="auth-mode-switch"><button type="button" className={mode === 'signIn' ? 'active' : ''} onClick={() => { setMode('signIn'); setError('') }}>{t('signIn')}</button><button type="button" className={mode === 'register' ? 'active' : ''} onClick={() => { setMode('register'); setError('') }}>{t('createAccount')}</button></div>
      <form className="profile-form" onSubmit={submitAuth}>
        {mode === 'register' && <><label>{t('firstName')}<input name="firstName" required autoComplete="given-name" value={form.firstName} onChange={updateField}/></label><label>{t('lastName')}<input name="lastName" required autoComplete="family-name" value={form.lastName} onChange={updateField}/></label></>}
        <label>{t('email')}<input name="email" type="email" required autoComplete="email" value={form.email} onChange={updateField}/></label>
        <label>{t('password')}<input name="password" type="password" required autoComplete={mode === 'register' ? 'new-password' : 'current-password'} value={form.password} onChange={updateField}/></label>
        {mode === 'register' && <label>{t('greetingPreference')}<select name="gender" value={form.gender} onChange={updateField}><option value="male">{t('masculine')}</option><option value="female">{t('feminine')}</option></select></label>}
        {error && <p className="form-message error" role="alert">{t(authErrors[error] || error)}</p>}
        <button className="button button-dark" type="submit">{mode === 'register' ? t('createAccount') : t('signIn')}</button>
      </form>
    </section></main>
  }

  const fullName = `${user.firstName} ${user.lastName}`.trim()
  return <main className="container profile-page"><div className="profile-heading"><p className="eyebrow">{t('account')}</p><h1>{t('profile')}</h1></div><section className="account-panel">
    <div className="account-panel-heading"><div className="profile-welcome"><div className="avatar">{fullName.charAt(0) || <UserRound size={22}/>}</div><div><p>{t('welcome')}</p><h2>{fullName}</h2><small>{user.email}</small></div></div><button className="sign-out-button" type="button" onClick={() => { signOut(); navigate('/profile', { replace: true }) }}><LogOut size={17}/>{t('signOut')}</button></div>
    <div className="account-shortcuts"><Link to="/wishlist"><Heart size={18}/>{t('wishlistTitle')}</Link></div>
    <h2>{t('personalInfo')}</h2>
    <form className="profile-form" onSubmit={saveProfile}>
      <label>{t('firstName')}<input name="firstName" required autoComplete="given-name" value={form.firstName} onChange={updateField}/></label>
      <label>{t('lastName')}<input name="lastName" required autoComplete="family-name" value={form.lastName} onChange={updateField}/></label>
      <label>{t('email')}<input type="email" value={user.email} readOnly/></label>
      <label>{t('phone')}<input name="phone" autoComplete="tel" value={form.phone || ''} onChange={updateField}/></label>
      <label>{t('greetingPreference')}<select name="gender" value={form.gender} onChange={updateField}><option value="male">{t('masculine')}</option><option value="female">{t('feminine')}</option></select></label>
      {error && <p className="form-message error" role="alert">{t(authErrors[error] || error)}</p>}
      {message && <p className="form-message success" role="status">{message}</p>}
      <button className="button button-dark" type="submit">{t('save')}</button>
    </form>
    <p className="account-local-note">{t('localAccountNote')}</p>
  </section></main>
}
