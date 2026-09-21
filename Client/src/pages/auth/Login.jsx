import { useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { authLogin, verifyUser } from '../../store/auth/AuthThunk'
import { useNavigate } from 'react-router-dom'
import { useEffect } from 'react'

const Login = () => {
    const dispatch = useDispatch()
    const { loading, user } = useSelector(s => s.auth)
    const navigate = useNavigate()

    useEffect(() => {
        if (user) {
            if (user.role === 'admin') {
                navigate('/admin-dashboard')
            } else if (user.role === 'employee') {
                navigate('/employee-dashboard')
            }
        }
        dispatch(verifyUser());
    }, [user, dispatch, navigate]);
    const [data, setData] = useState({
        email: '',
        password: ''
    });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setData({
            ...data, [name]: value
        });
    };
    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            const res = await dispatch(authLogin(data)).unwrap();
            if (res.success) {
                if (res.user.role === 'admin') {
                    navigate('/admin-dashboard');
                } else {
                    navigate('/employee-dashboard');
                }
            }
        } catch {
            // error handled by redux / UI state
        }
    };

    return (
        <div className='bg-gray-50 min-h-screen flex items-center justify-center'>
            {!loading && (<div className='max-w-[400px] w-full p-8'>
                {/* Logo */}
                <div className='text-center mb-8'>
                    <img src="/logo.png" alt="Company Logo" className="h-20 mx-auto mb-4" />
                    <h1 className='text-3xl font-semibold text-gray-800'>Welcome Back</h1>
                    <p className='text-gray-600'>Sign in to access your dashboard</p>
                </div>
                {/* Form */}
                <div className='bg-white rounded-xl shadow-sm border border-gray-200 p-6'>
                    <form className='space-y-5' onSubmit={handleSubmit}>
                        <div>
                            <label className='block text-sm font-medium text-gray-700 mb-1'>Email Address</label>
                            <input
                                type="email"
                                name='email'
                                onChange={handleChange}
                                className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0052CC] focus:border-transparent outline-none'
                                placeholder='Enter your email'
                            />
                        </div>
                        <div>
                            <label className='block text-sm font-medium text-gray-700 mb-1'>Password</label>
                            <input
                                type="password"
                                name='password'
                                onChange={handleChange}
                                className='w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0052CC] focus:border-transparent outline-none'
                                placeholder='Enter your password'
                            />
                        </div>

                        <button
                            type="submit"
                            className='w-full bg-[#0052CC] hover:bg-[#003380] text-white py-2 px-4 rounded-lg font-semibold transition-colors'
                        >
                            Sign In
                        </button>
                    </form>
                </div>
            </div>)}
        </div>
    )
}

export default Login