import React, { useState, useEffect } from 'react'
import { Card, CardHeader, CardContent } from '@/components/common/Card'
import { Button } from '@/components/common/Button'
import { Input } from '@/components/common/Input'
import { Avatar } from '@/components/common/Avatar'
import { Badge } from '@/components/common/Badge'
import { useAuthStore } from '@/stores/authStore'
import { User, Mail, Calendar, Shield, Key, Save } from 'lucide-react'
import toast from 'react-hot-toast'

const ProfilePage: React.FC = () => {
  const { user, updateProfile } = useAuthStore()
  const [isEditing, setIsEditing] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [formData, setFormData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
  })

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
      })
    }
  }, [user])

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }))
  }

  const handleSave = async () => {
    setIsLoading(true)
    try {
      await updateProfile(formData)
      setIsEditing(false)
      toast.success('Profile updated successfully')
    } catch (error) {
      toast.error('Failed to update profile')
    } finally {
      setIsLoading(false)
    }
  }

  const handleCancel = () => {
    setFormData({
      first_name: user?.first_name || '',
      last_name: user?.last_name || '',
      email: user?.email || '',
    })
    setIsEditing(false)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <p className="text-gray-500">Loading profile...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Profile</h1>
          <p className="mt-1 text-gray-600">Manage your account settings and preferences</p>
        </div>
        <Button
          variant={isEditing ? 'outline' : 'primary'}
          onClick={() => (isEditing ? handleCancel() : setIsEditing(true))}
        >
          {isEditing ? 'Cancel' : 'Edit Profile'}
        </Button>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Profile Information */}
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <User size={20} />
              <h2 className="text-lg font-medium text-gray-900">Personal Information</h2>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-4">
              <Avatar user={user} size="lg" />
              <div>
                <h3 className="text-lg font-medium text-gray-900">
                  {user.first_name} {user.last_name}
                </h3>
                <p className="text-gray-500">{user.email}</p>
              </div>
            </div>

            <div className="space-y-3">
              <Input
                label="First Name"
                value={formData.first_name}
                onChange={(e) => handleInputChange('first_name', e.target.value)}
                disabled={!isEditing}
              />
              <Input
                label="Last Name"
                value={formData.last_name}
                onChange={(e) => handleInputChange('last_name', e.target.value)}
                disabled={!isEditing}
              />
              <Input
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => handleInputChange('email', e.target.value)}
                disabled={!isEditing}
              />
            </div>

            {isEditing && (
              <div className="flex space-x-3 pt-4">
                <Button onClick={handleSave} disabled={isLoading} className="flex-1">
                  <Save size={16} className="mr-2" />
                  {isLoading ? 'Saving...' : 'Save Changes'}
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Account Details */}
        <Card>
          <CardHeader>
            <div className="flex items-center space-x-2">
              <Shield size={20} />
              <h2 className="text-lg font-medium text-gray-900">Account Details</h2>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between py-3">
              <div className="flex items-center space-x-2">
                <Mail size={16} className="text-gray-400" />
                <span className="text-sm text-gray-600">Email Verified</span>
              </div>
              <Badge variant={user.is_verified ? 'success' : 'warning'}>
                {user.is_verified ? 'Verified' : 'Unverified'}
              </Badge>
            </div>

            <div className="flex items-center justify-between py-3">
              <div className="flex items-center space-x-2">
                <Calendar size={16} className="text-gray-400" />
                <span className="text-sm text-gray-600">Member Since</span>
              </div>
              <span className="text-sm text-gray-900">{formatDate(user.created_at)}</span>
            </div>

            <div className="flex items-center justify-between py-3">
              <div className="flex items-center space-x-2">
                <Shield size={16} className="text-gray-400" />
                <span className="text-sm text-gray-600">Account Status</span>
              </div>
              <Badge variant="success">Active</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Security Section */}
      <Card className="mt-6">
        <CardHeader>
          <div className="flex items-center space-x-2">
            <Key size={20} />
            <h2 className="text-lg font-medium text-gray-900">Security</h2>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <Button variant="outline" className="w-full justify-start">
              <Key size={16} className="mr-2" />
              Change Password
            </Button>
            <Button variant="outline" className="w-full justify-start">
              <Shield size={16} className="mr-2" />
              Enable Two-Factor Authentication
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

export { ProfilePage }
