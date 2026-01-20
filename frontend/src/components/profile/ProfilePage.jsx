import { useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import AppLayout from '../layout/AppLayout';
import { FaUser, FaEnvelope, FaCalendarAlt, FaLock, FaEye, FaEyeSlash } from 'react-icons/fa';
import { authAPI } from '../../services/api/auth';

const ProfilePage = () => {
  const { user } = useAuth();
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordForm, setPasswordForm] = useState({
    old_password: '',
    password: '',
    password_confirmation: '',
  });
  const [passwordErrors, setPasswordErrors] = useState({});
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordSuccess, setPasswordSuccess] = useState(false);

  const handlePasswordChange = (e) => {
    const { name, value } = e.target;
    setPasswordForm(prev => ({
      ...prev,
      [name]: value
    }));
    // Clear errors when user types
    if (passwordErrors[name]) {
      setPasswordErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    setPasswordSuccess(false);
  };

  const validatePasswordForm = () => {
    const errors = {};
    
    if (!passwordForm.old_password) {
      errors.old_password = 'Current password is required';
    }
    
    if (!passwordForm.password) {
      errors.password = 'New password is required';
    } else if (passwordForm.password.length < 8) {
      errors.password = 'Password must be at least 8 characters';
    }
    
    if (!passwordForm.password_confirmation) {
      errors.password_confirmation = 'Please confirm your new password';
    } else if (passwordForm.password !== passwordForm.password_confirmation) {
      errors.password_confirmation = 'Passwords do not match';
    }
    
    setPasswordErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmitPasswordChange = async (e) => {
    e.preventDefault();
    setPasswordSuccess(false);
    
    if (!validatePasswordForm()) {
      return;
    }

    setIsChangingPassword(true);
    try {
      await authAPI.changePassword(
        passwordForm.old_password,
        passwordForm.password,
        passwordForm.password_confirmation
      );
      
      setPasswordForm({
        old_password: '',
        password: '',
        password_confirmation: '',
      });
      setPasswordErrors({});
      setPasswordSuccess(true);
      
      // Clear success message after 5 seconds
      setTimeout(() => setPasswordSuccess(false), 5000);
    } catch (error) {
      const errors = {};
      if (error.response?.data?.errors) {
        const apiErrors = error.response.data.errors;
        if (apiErrors.old_password) {
          errors.old_password = apiErrors.old_password[0];
        }
        if (apiErrors.password) {
          errors.password = apiErrors.password[0];
        }
        if (apiErrors.password_confirmation) {
          errors.password_confirmation = apiErrors.password_confirmation[0];
        }
      } else if (error.response?.data?.message) {
        errors.general = error.response.data.message;
      } else {
        errors.general = 'An error occurred while changing password. Please try again.';
      }
      setPasswordErrors(errors);
    } finally {
      setIsChangingPassword(false);
    }
  };

  if (!user) {
    return (
      <AppLayout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-gray-500">Loading profile...</div>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="bg-white rounded-lg shadow-sm pt-4 pb-6 px-6 sm:p-8">
        <div className="mb-6">
          <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Profile</h1>
          <p className="text-gray-600">View and manage your account information</p>
        </div>

        <div className="space-y-6">
          {/* Profile Information Card */}
          <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-blue-100 rounded-full p-4">
                <FaUser className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">{user.name || 'User'}</h2>
                <p className="text-sm text-gray-500">Account Information</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-start gap-3 pb-4 border-b border-gray-200">
                <FaEnvelope className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-500 block mb-1">Email Address</label>
                  <p className="text-gray-900">{user.email || 'Not provided'}</p>
                </div>
              </div>

              <div className="flex items-start gap-3 pb-4 border-b border-gray-200">
                <FaUser className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                <div className="flex-1">
                  <label className="text-sm font-medium text-gray-500 block mb-1">Name</label>
                  <p className="text-gray-900">{user.name || 'Not provided'}</p>
                </div>
              </div>

              {user.created_at && (
                <div className="flex items-start gap-3">
                  <FaCalendarAlt className="h-5 w-5 text-gray-400 mt-0.5 flex-shrink-0" />
                  <div className="flex-1">
                    <label className="text-sm font-medium text-gray-500 block mb-1">Member Since</label>
                    <p className="text-gray-900">
                      {new Date(user.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric'
                      })}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Change Password Card */}
          <div className="bg-gray-50 rounded-lg p-6 border border-gray-200">
            <div className="flex items-center gap-4 mb-6">
              <div className="bg-blue-100 rounded-full p-4">
                <FaLock className="h-8 w-8 text-blue-600" />
              </div>
              <div>
                <h2 className="text-xl font-semibold text-gray-900">Change Password</h2>
                <p className="text-sm text-gray-500">Update your account password</p>
              </div>
            </div>

            {passwordSuccess && (
              <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-md">
                <p className="text-sm text-green-800 font-medium">Password changed successfully!</p>
              </div>
            )}

            {passwordErrors.general && (
              <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md">
                <p className="text-sm text-red-800">{passwordErrors.general}</p>
              </div>
            )}

            <form onSubmit={handleSubmitPasswordChange} className="space-y-4">
              <div>
                <label htmlFor="old_password" className="block text-sm font-medium text-gray-700 mb-1">
                  Current Password
                </label>
                <div className="relative">
                  <input
                    type={showOldPassword ? 'text' : 'password'}
                    id="old_password"
                    name="old_password"
                    value={passwordForm.old_password}
                    onChange={handlePasswordChange}
                    className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      passwordErrors.old_password ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Enter your current password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowOldPassword(!showOldPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showOldPassword ? <FaEyeSlash className="h-5 w-5" /> : <FaEye className="h-5 w-5" />}
                  </button>
                </div>
                {passwordErrors.old_password && (
                  <p className="mt-1 text-sm text-red-600">{passwordErrors.old_password}</p>
                )}
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showNewPassword ? 'text' : 'password'}
                    id="password"
                    name="password"
                    value={passwordForm.password}
                    onChange={handlePasswordChange}
                    className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      passwordErrors.password ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Enter your new password (min. 8 characters)"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showNewPassword ? <FaEyeSlash className="h-5 w-5" /> : <FaEye className="h-5 w-5" />}
                  </button>
                </div>
                {passwordErrors.password && (
                  <p className="mt-1 text-sm text-red-600">{passwordErrors.password}</p>
                )}
              </div>

              <div>
                <label htmlFor="password_confirmation" className="block text-sm font-medium text-gray-700 mb-1">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? 'text' : 'password'}
                    id="password_confirmation"
                    name="password_confirmation"
                    value={passwordForm.password_confirmation}
                    onChange={handlePasswordChange}
                    className={`w-full px-4 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      passwordErrors.password_confirmation ? 'border-red-300' : 'border-gray-300'
                    }`}
                    placeholder="Confirm your new password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirmPassword ? <FaEyeSlash className="h-5 w-5" /> : <FaEye className="h-5 w-5" />}
                  </button>
                </div>
                {passwordErrors.password_confirmation && (
                  <p className="mt-1 text-sm text-red-600">{passwordErrors.password_confirmation}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={isChangingPassword}
                className="w-full sm:w-auto px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
              >
                {isChangingPassword ? 'Changing Password...' : 'Change Password'}
              </button>
            </form>
          </div>
        </div>
      </div>
    </AppLayout>
  );
};

export default ProfilePage;
