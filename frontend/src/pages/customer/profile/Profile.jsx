
import { useEffect, useState } from 'react';
import { toast } from 'react-hot-toast';

import userService from '../../../services/customer/userService';
import './Profile.css';

function Profile() {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const data = await userService.getMe();
        setUser(data);
      } catch (error) {
        toast.error(
          error.response?.data?.detail ||
          'Unable to load profile information.'
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchProfile();
  }, []);

  if (isLoading) {
    return (
      <div className="profile-loading">
        Loading profile...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="profile-error">
        <h2>Unable to load profile</h2>
        <p>Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="profile-page">
      <div className="profile-container">
        <div className="profile-header">
          <h1>My Profile</h1>
          <p>View your personal account information.</p>
        </div>

        <div className="profile-card">
          <div className="profile-avatar">
            {user.full_name?.charAt(0)?.toUpperCase() || 'U'}
          </div>

          <div className="profile-user-heading">
            <h2>{user.full_name}</h2>
            <p>@{user.username}</p>
          </div>

          <div className="profile-divider" />

          <div className="profile-information">
            <div className="profile-field">
              <span>Username</span>
              <strong>{user.username}</strong>
            </div>

            <div className="profile-field">
              <span>Email</span>
              <strong>{user.email}</strong>
            </div>

            <div className="profile-field">
              <span>Full Name</span>
              <strong>{user.full_name}</strong>
            </div>

            <div className="profile-field">
              <span>Phone Number</span>
              <strong>{user.phone || 'Not provided'}</strong>
            </div>
          </div>

          <div className="profile-divider" />

          <div className="profile-account-status">
            <h3>Account Status</h3>

            <div className="profile-status-row">
              <span>Account</span>
              <span
                className={`profile-status ${
                  user.is_active ? 'active' : 'inactive'
                }`}
              >
                {user.is_active ? 'Active' : 'Inactive'}
              </span>
            </div>

            <div className="profile-status-row">
              <span>Email Verification</span>
              <span
                className={`profile-status ${
                  user.is_verified ? 'verified' : 'unverified'
                }`}
              >
                {user.is_verified ? 'Verified' : 'Not Verified'}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;
