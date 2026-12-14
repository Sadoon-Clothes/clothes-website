/* eslint-disable react-refresh/only-export-components */
import { createContext, useContext, useState } from 'react'
import { useLocale } from './LocaleContext'

const AuthContext = createContext(null)
const ACCOUNTS_KEY = 'sadoon-local-accounts'
const SESSION_KEY = 'sadoon-local-session'

function readAccounts() {
  const saved = localStorage.getItem(ACCOUNTS_KEY)
  if (!saved) return {}
  const accounts = JSON.parse(saved)
  if (!accounts || Array.isArray(accounts) || typeof accounts !== 'object') {
    throw new Error('invalid_account_storage')
  }
  return accounts
}

function publicUser(account) {
  const profile = { ...account }
  delete profile.passwordHash
  delete profile.passwordSalt
  return profile
}

function readSession() {
  const email = localStorage.getItem(SESSION_KEY)
  if (!email) return null
  const account = readAccounts()[email]
  return account ? publicUser(account) : null
}

function toHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function fromHex(value) {
  return new Uint8Array(value.match(/.{2}/g).map((byte) => Number.parseInt(byte, 16)))
}

async function hashPassword(password, salt) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits'])
  const result = await crypto.subtle.deriveBits({
    name: 'PBKDF2',
    salt: fromHex(salt),
    iterations: 120000,
    hash: 'SHA-256',
  }, key, 256)
  return toHex(new Uint8Array(result))
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readSession)
  const { setGender } = useLocale()

  const register = async ({ firstName, lastName, email, password, gender }) => {
    const normalizedEmail = email.trim().toLowerCase()
    if (!firstName.trim() || !lastName.trim()) throw new Error('name_required')
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) throw new Error('email_invalid')
    if (password.length < 8) throw new Error('password_too_short')

    const accounts = readAccounts()
    if (accounts[normalizedEmail]) throw new Error('email_exists')

    const passwordSalt = toHex(crypto.getRandomValues(new Uint8Array(16)))
    const account = {
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: normalizedEmail,
      phone: '',
      gender,
      passwordSalt,
      passwordHash: await hashPassword(password, passwordSalt),
    }
    accounts[normalizedEmail] = account
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
    localStorage.setItem(SESSION_KEY, normalizedEmail)
    setUser(publicUser(account))
    setGender(gender)
    return publicUser(account)
  }

  const signIn = async ({ email, password }) => {
    const normalizedEmail = email.trim().toLowerCase()
    const account = readAccounts()[normalizedEmail]
    if (!account?.passwordSalt || !account.passwordHash || await hashPassword(password, account.passwordSalt) !== account.passwordHash) {
      throw new Error('invalid_credentials')
    }
    localStorage.setItem(SESSION_KEY, normalizedEmail)
    setUser(publicUser(account))
    setGender(account.gender)
    return publicUser(account)
  }

  const updateProfile = ({ firstName, lastName, phone, gender }) => {
    if (!firstName.trim() || !lastName.trim()) throw new Error('name_required')
    const accounts = readAccounts()
    const account = accounts[user.email]
    if (!account) throw new Error('account_not_found')
    const updatedAccount = { ...account, firstName: firstName.trim(), lastName: lastName.trim(), phone: phone.trim(), gender }
    accounts[user.email] = updatedAccount
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts))
    setUser(publicUser(updatedAccount))
    setGender(gender)
    return publicUser(updatedAccount)
  }

  const signOut = () => {
    localStorage.removeItem(SESSION_KEY)
    setUser(null)
    setGender('male')
  }

  return <AuthContext.Provider value={{ user, register, signIn, updateProfile, signOut }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
