import { useEffect } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import toast from 'react-hot-toast'

const AuthCallback = () => {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { checkAuth } = useAuth()

  useEffect(() => {
    const handleCallback = async () => {
      const token = searchParams.get('token')

      if (token) {
        localStorage.setItem('token', token)
        await checkAuth()
        toast.success('Successfully signed in with Google!')
        navigate('/')
      } else {
        toast.error('Authentication failed')
        navigate('/login')
      }
    }

    handleCallback()
  }, [searchParams, navigate, checkAuth])

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-indigo-600 mb-4"></div>
        <p className="text-xl font-semibold text-gray-700">Completing sign in...</p>
      </div>
    </div>
  )
}

export default AuthCallback