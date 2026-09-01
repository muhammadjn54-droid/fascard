import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { axiosRequest, getUserIdFromToken } from '../../utils/token'
import type { UserProfile } from '../../types/api'
import { useToast } from '../../context/ToastContext'

type TabKey = 'profile' | 'address' | 'payment' | 'orders' | 'returns' | 'cancellations'

const Account = () => {
  const { t } = useTranslation()
  const { showToast } = useToast()
  const [activeTab, setActiveTab] = useState<TabKey>('profile')
  const [profile, setProfile] = useState<UserProfile | null>(null)
  const userId = getUserIdFromToken()
  const [loading, setLoading] = useState(!userId)
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  
  const [firstName, setFirstName] = useState('')
  const [lastName, setLastName] = useState('')
  const [email, setEmail] = useState('')
  const [phoneNumber, setPhoneNumber] = useState('')
  const [dob, setDob] = useState('')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmNewPassword, setConfirmNewPassword] = useState('')

  useEffect(() => {
    window.scrollTo(0, 0)
    if (!userId) return

    axiosRequest
      .get('/UserProfile/get-user-profile-by-id', { params: { id: userId } })
      .then(({ data }) => {
        const p = data?.data
        setProfile(p)
        if (p) {
          setFirstName(p.firstName || '')
          setLastName(p.lastName || '')
          setEmail(p.email || '')
          setPhoneNumber(p.phoneNumber || '')
          setDob(p.dob === '0001-01-01' ? '' : p.dob || '')
        }
      })
      .catch((error) => console.error('Failed to load profile', error))
      .finally(() => setLoading(false))
  }, [])

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!profile) return
    setSaving(true)
    setMessage('')
    try {
      const formData = new FormData()
      formData.append('FirstName', firstName)
      formData.append('LastName', lastName)
      formData.append('Email', email)
      formData.append('PhoneNumber', phoneNumber)
      formData.append('Dob', dob || '0001-01-01')
      
      await axiosRequest.put('/UserProfile/update-user-profile', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      })
      setMessage(t('account.save_success', 'Profile updated successfully!'))
      showToast(t('account.save_success', 'Profile updated successfully!'))
    } catch (err: any) {
      setMessage(err?.response?.data?.errors?.[0] || t('account.save_error', 'Failed to update profile.'))
      showToast(err?.response?.data?.errors?.[0] || t('account.save_error', 'Failed to update profile.'))
    } finally {
      setSaving(false)
    }
  }

  const displayName = profile
    ? [firstName || profile.firstName, lastName || profile.lastName].filter(Boolean).join(' ') || profile.userName
    : ''

  const tabs: { key: TabKey; label: string; heading: string; group: number }[] = [
    { key: 'profile', label: t('account.my_profile', 'My Profile'), heading: t('account.edit_your_profile', 'Edit Your Profile'), group: 1 },
    { key: 'address', label: t('account.address_book', 'Address Book'), heading: t('account.address_book', 'Address Book'), group: 1 },
    { key: 'payment', label: t('account.my_payment_options', 'My Payment Options'), heading: t('account.my_payment_options', 'My Payment Options'), group: 1 },
    { key: 'orders', label: t('account.my_orders', 'My Orders'), heading: t('account.my_orders', 'My Orders'), group: 2 },
    { key: 'returns', label: t('account.my_returns', 'My Returns'), heading: t('account.my_returns', 'My Returns'), group: 2 },
    { key: 'cancellations', label: t('account.my_cancellations', 'My Cancellations'), heading: t('account.my_cancellations', 'My Cancellations'), group: 2 },
  ]

  const renderProfile = () => (
    <form onSubmit={handleSave} className="flex flex-col gap-6">
      {userId && (
        <div className="bg-blue-50 dark:bg-blue-500/10 border border-blue-200 dark:border-blue-500/30 rounded-lg p-4">
          <p className="text-xs text-blue-600 dark:text-blue-400 mb-1 font-medium">Your User ID</p>
          <div className="flex items-center justify-between gap-3">
            <code className="text-sm font-mono text-blue-700 dark:text-blue-300 break-all">{userId}</code>
            <button
              type="button"
              onClick={() => {
                navigator.clipboard.writeText(userId)
                showToast('✅ User ID copied to clipboard!')
              }}
              className="text-xs px-3 py-1 bg-blue-100 dark:bg-blue-500/20 text-blue-600 dark:text-blue-400 rounded hover:bg-blue-200 dark:hover:bg-blue-500/30 transition-colors font-medium whitespace-nowrap"
            >
              Copy
            </button>
          </div>
          <p className="text-xs text-blue-500 dark:text-blue-400 mt-2">
            Use this ID to <a href="/assign-admin" className="underline font-medium">assign yourself admin role</a>
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col gap-2">
          <label className="text-sm text-black dark:text-gray-300">{t('checkout.first_name', 'First Name')}</label>
          <input
            type="text"
            value={firstName}
            onChange={(e) => setFirstName(e.target.value)}
            className="w-full bg-[#f5f5f5] dark:bg-slate-800 dark:text-white rounded px-4 py-3 text-sm outline-none focus:bg-gray-100 dark:focus:bg-slate-700 transition-colors"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm text-black dark:text-gray-300">{t('checkout.last_name', 'Last Name')}</label>
          <input
            type="text"
            value={lastName}
            onChange={(e) => setLastName(e.target.value)}
            className="w-full bg-[#f5f5f5] dark:bg-slate-800 dark:text-white rounded px-4 py-3 text-sm outline-none focus:bg-gray-100 dark:focus:bg-slate-700 transition-colors"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="flex flex-col gap-2">
          <label className="text-sm text-black dark:text-gray-300">{t('auth.email_placeholder2', 'Email')}</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-[#f5f5f5] dark:bg-slate-800 dark:text-white rounded px-4 py-3 text-sm outline-none focus:bg-gray-100 dark:focus:bg-slate-700 transition-colors"
          />
        </div>
        <div className="flex flex-col gap-2">
          <label className="text-sm text-black dark:text-gray-300">{t('auth.phone_placeholder', 'Phone Number')}</label>
          <input
            type="text"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            className="w-full bg-[#f5f5f5] dark:bg-slate-800 dark:text-white rounded px-4 py-3 text-sm outline-none focus:bg-gray-100 dark:focus:bg-slate-700 transition-colors"
          />
        </div>
      </div>

      <div className="flex flex-col gap-4 mt-4">
        <h3 className="text-base font-medium mb-1 dark:text-white">{t('account.password_changes', 'Password Changes')}</h3>
        <input 
          type="password" 
          placeholder={t('account.current_password', 'Current Password')}
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          className="w-full bg-[#f5f5f5] dark:bg-slate-800 dark:text-white rounded px-4 py-3 text-sm outline-none focus:bg-gray-100 dark:focus:bg-slate-700 transition-colors"
        />
        <input 
          type="password" 
          placeholder={t('account.new_password', 'New Password')}
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          className="w-full bg-[#f5f5f5] dark:bg-slate-800 dark:text-white rounded px-4 py-3 text-sm outline-none focus:bg-gray-100 dark:focus:bg-slate-700 transition-colors"
        />
        <input 
          type="password" 
          placeholder={t('account.confirm_new_password', 'Confirm New Password')}
          value={confirmNewPassword}
          onChange={(e) => setConfirmNewPassword(e.target.value)}
          className="w-full bg-[#f5f5f5] dark:bg-slate-800 dark:text-white rounded px-4 py-3 text-sm outline-none focus:bg-gray-100 dark:focus:bg-slate-700 transition-colors"
        />
      </div>

      {message && (
        <div className={`text-sm text-center px-4 py-2 rounded ${message.includes('success') ? 'text-green-600 bg-green-50 border border-green-200' : 'text-red-500 bg-red-50 border border-red-200'}`}>
          {message}
        </div>
      )}

      <div className="flex items-center justify-end gap-6 mt-6">
        <button 
          type="button" 
          onClick={() => {
            setFirstName(profile?.firstName || '')
            setLastName(profile?.lastName || '')
            setEmail(profile?.email || '')
            setPhoneNumber(profile?.phoneNumber || '')
            setDob(profile?.dob === '0001-01-01' ? '' : profile?.dob || '')
            setMessage('')
          }}
          className="text-black dark:text-white font-medium hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
        >
          {t('account.cancel', 'Cancel')}
        </button>
        <button 
          type="submit"
          disabled={saving}
          className="bg-[#db4444] text-white px-10 py-3 rounded font-medium hover:bg-red-600 transition-colors disabled:opacity-50"
        >
          {saving ? t('account.saving', 'Saving...') : t('account.save_changes', 'Save Changes')}
        </button>
      </div>
    </form>
  )

  const renderAddress = () => (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="text-lg font-medium mb-4 dark:text-white">Billing Address</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm text-black dark:text-gray-300">Address</label>
            <input type="text" placeholder="123 Main Street" className="w-full bg-[#f5f5f5] dark:bg-slate-800 dark:text-white rounded px-4 py-3 text-sm outline-none focus:bg-gray-100 dark:focus:bg-slate-700 transition-colors" />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm text-black dark:text-gray-300">City</label>
            <input type="text" placeholder="Dushanbe" className="w-full bg-[#f5f5f5] dark:bg-slate-800 dark:text-white rounded px-4 py-3 text-sm outline-none focus:bg-gray-100 dark:focus:bg-slate-700 transition-colors" />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm text-black dark:text-gray-300">Country</label>
            <input type="text" placeholder="Tajikistan" className="w-full bg-[#f5f5f5] dark:bg-slate-800 dark:text-white rounded px-4 py-3 text-sm outline-none focus:bg-gray-100 dark:focus:bg-slate-700 transition-colors" />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm text-black dark:text-gray-300">Zip Code</label>
            <input type="text" placeholder="734000" className="w-full bg-[#f5f5f5] dark:bg-slate-800 dark:text-white rounded px-4 py-3 text-sm outline-none focus:bg-gray-100 dark:focus:bg-slate-700 transition-colors" />
          </div>
        </div>
      </div>
      <div>
        <h3 className="text-lg font-medium mb-4 dark:text-white">Shipping Address</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm text-black dark:text-gray-300">Address</label>
            <input type="text" placeholder="456 Oak Avenue" className="w-full bg-[#f5f5f5] dark:bg-slate-800 dark:text-white rounded px-4 py-3 text-sm outline-none focus:bg-gray-100 dark:focus:bg-slate-700 transition-colors" />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm text-black dark:text-gray-300">City</label>
            <input type="text" placeholder="Khujand" className="w-full bg-[#f5f5f5] dark:bg-slate-800 dark:text-white rounded px-4 py-3 text-sm outline-none focus:bg-gray-100 dark:focus:bg-slate-700 transition-colors" />
          </div>
        </div>
      </div>
      <div className="flex items-center justify-end gap-6 mt-6">
        <button className="text-black dark:text-white font-medium hover:text-gray-600 dark:hover:text-gray-300 transition-colors">Cancel</button>
        <button onClick={() => showToast(t('account.save_success', 'Address saved successfully!'))} className="bg-[#db4444] text-white px-10 py-3 rounded font-medium hover:bg-red-600 transition-colors">Save Address</button>
      </div>
    </div>
  )

  const renderPayment = () => (
    <div className="flex flex-col gap-6">
      <div>
        <h3 className="text-lg font-medium mb-4 dark:text-white">Payment Method</h3>
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded">
            <input type="radio" name="payment" defaultChecked className="w-4 h-4 accent-[#db4444]" />
            <div className="flex flex-col">
              <span className="text-sm font-medium text-black dark:text-white">Visa •••• 4242</span>
              <span className="text-xs text-gray-500">Expires 12/27</span>
            </div>
          </div>
          <div className="flex items-center gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded">
            <input type="radio" name="payment" className="w-4 h-4 accent-[#db4444]" />
            <div className="flex flex-col">
              <span className="text-sm font-medium text-black dark:text-white">Mastercard •••• 1234</span>
              <span className="text-xs text-gray-500">Expires 08/26</span>
            </div>
          </div>
        </div>
      </div>
      <div>
        <h3 className="text-lg font-medium mb-4 dark:text-white">Add New Card</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="flex flex-col gap-2">
            <label className="text-sm text-black dark:text-gray-300">Card Number</label>
            <input type="text" placeholder="0000 0000 0000 0000" className="w-full bg-[#f5f5f5] dark:bg-slate-800 dark:text-white rounded px-4 py-3 text-sm outline-none focus:bg-gray-100 dark:focus:bg-slate-700 transition-colors" />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm text-black dark:text-gray-300">Card Holder</label>
            <input type="text" placeholder="John Doe" className="w-full bg-[#f5f5f5] dark:bg-slate-800 dark:text-white rounded px-4 py-3 text-sm outline-none focus:bg-gray-100 dark:focus:bg-slate-700 transition-colors" />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm text-black dark:text-gray-300">Expiry Date</label>
            <input type="text" placeholder="MM/YY" className="w-full bg-[#f5f5f5] dark:bg-slate-800 dark:text-white rounded px-4 py-3 text-sm outline-none focus:bg-gray-100 dark:focus:bg-slate-700 transition-colors" />
          </div>
          <div className="flex flex-col gap-2">
            <label className="text-sm text-black dark:text-gray-300">CVV</label>
            <input type="text" placeholder="123" className="w-full bg-[#f5f5f5] dark:bg-slate-800 dark:text-white rounded px-4 py-3 text-sm outline-none focus:bg-gray-100 dark:focus:bg-slate-700 transition-colors" />
          </div>
        </div>
      </div>
      <div className="flex items-center justify-end gap-6 mt-6">
        <button onClick={() => showToast('Payment method added successfully!')} className="bg-[#db4444] text-white px-10 py-3 rounded font-medium hover:bg-red-600 transition-colors">Add Card</button>
      </div>
    </div>
  )

  const renderEmpty = (title: string) => (
    <div className="flex flex-col items-center justify-center py-20 text-center">
      <div className="w-16 h-16 rounded-full bg-[#f5f5f5] dark:bg-slate-800 flex items-center justify-center mb-4">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-gray-400"><path d="M3 7v10a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V7M3 7l9 6 9-6M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2"/></svg>
      </div>
      <h3 className="text-lg font-medium text-black dark:text-white mb-2">{title}</h3>
      <p className="text-sm text-gray-500 mb-6">{t('wishlist.empty', 'You have no items yet.')}</p>
      <Link to="/products" className="inline-block px-10 py-3 border border-gray-400 rounded font-medium hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors text-black dark:text-white">
        {t('cart.return_shop', 'Go To Shop')}
      </Link>
    </div>
  )

  if (loading) {
    return <div className="py-20 text-center text-xl">{t('details.loading', 'Loading...')}</div>
  }

  const activeHeading = tabs.find((tab) => tab.key === activeTab)?.heading || ''

  return (
    <div className="container mx-auto px-4 max-w-7xl py-10">
      <div className="flex justify-between items-center mb-10">
        <div className="flex gap-2 text-sm text-gray-500 dark:text-gray-400">
          <Link to="/" className="hover:text-black dark:hover:text-white transition-colors">{t('nav.home', 'Home')}</Link>
          <span>/</span>
          <span className="text-black dark:text-white font-medium">{t('account.my_account', 'My Account')}</span>
        </div>
        <div className="text-sm">
          {t('account.welcome', 'Welcome!')} <span className="text-[#db4444] font-medium">{displayName}</span>
        </div>
      </div>

      <div className="flex flex-col md:flex-row gap-10 lg:gap-20">
        <aside className="w-full md:w-[250px] flex-shrink-0">
          <div className="flex flex-col gap-6">
            {[1, 2].map((group) => (
              <div key={group} className="flex flex-col gap-3">
                {group === 1 && <h3 className="font-semibold text-base text-black dark:text-white">{t('account.manage_my_account', 'Manage My Account')}</h3>}
                {group === 2 && <h3 className="font-semibold text-base text-black dark:text-white">{t('account.my_orders', 'My Orders')}</h3>}
                <div className="flex md:flex-col gap-4 md:gap-2 md:pl-4 text-sm">
                  {tabs.filter((tab) => tab.group === group).map((tab) => (
                    <button
                      key={tab.key}
                      onClick={() => setActiveTab(tab.key)}
                      className={`whitespace-nowrap md:whitespace-normal md:text-left transition-colors ${
                        activeTab === tab.key
                          ? 'text-[#db4444] font-medium'
                          : 'text-gray-500 hover:text-black dark:hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>
            ))}

            <div className="flex flex-col gap-3">
              <Link to="/wishlist" className="font-semibold text-base text-black dark:text-white cursor-pointer hover:text-[#db4444] dark:hover:text-[#db4444] transition-colors">{t('account.my_wishlist', 'My WishList')}</Link>
            </div>

            <div className="flex flex-col gap-3 pt-4 border-t border-gray-200 dark:border-gray-700">
              <Link to="/admin-login" className="font-semibold text-base text-[#db4444] cursor-pointer hover:text-red-600 dark:hover:text-red-400 transition-colors">{t('account.go_to_admin', 'Go to Admin')}</Link>
            </div>
          </div>
        </aside>

        <div className="flex-1 bg-white dark:bg-slate-900 shadow-[0_0_10px_rgba(0,0,0,0.05)] rounded px-8 py-10 lg:px-12 lg:py-10 transition-colors">
          <h2 className="text-[#db4444] text-xl font-medium mb-8">{activeHeading}</h2>

          {activeTab === 'profile' && renderProfile()}
          {activeTab === 'address' && renderAddress()}
          {activeTab === 'payment' && renderPayment()}
          {activeTab === 'orders' && renderEmpty(t('account.my_orders', 'No orders yet'))}
          {activeTab === 'returns' && renderEmpty(t('account.my_returns', 'No returns yet'))}
          {activeTab === 'cancellations' && renderEmpty(t('account.my_cancellations', 'No cancellations yet'))}
        </div>
      </div>
    </div>
  )
}

export default Account
