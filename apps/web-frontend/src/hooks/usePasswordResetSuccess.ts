import { useEffect } from 'react'
import toast from 'react-hot-toast'

interface PasswordResetSuccess {
  success: boolean
  timestamp: number
  email: string
}

// Hook để kiểm tra và hiển thị thông báo password reset thành công
export const usePasswordResetSuccess = () => {
  useEffect(() => {
    // Kiểm tra xem có thông tin password reset thành công trong localStorage không
    const storedData = localStorage.getItem('passwordResetSuccess')

    if (storedData) {
      try {
        const data: PasswordResetSuccess = JSON.parse(storedData)

        // Kiểm tra xem dữ liệu có hợp lệ và chưa quá 24 giờ không
        const hoursSinceReset = (Date.now() - data.timestamp) / (1000 * 60 * 60)

        if (data.success && hoursSinceReset < 24) {
          // Hiển thị thông báo thành công trên tất cả các trang
          toast.success(`Đã đổi mật khẩu thành công cho ${data.email}!`, {
            duration: 5000, // Hiển thị 5 giây
            icon: '🎉',
          })

          // Xóa thông tin sau khi hiển thị để không hiển thị lại
          localStorage.removeItem('passwordResetSuccess')
        } else if (hoursSinceReset >= 24) {
          // Xóa dữ liệu cũ sau 24 giờ
          localStorage.removeItem('passwordResetSuccess')
        }
      } catch (error) {
        // Nếu có lỗi parsing, xóa dữ liệu không hợp lệ
        localStorage.removeItem('passwordResetSuccess')
        console.error('Error parsing password reset success data:', error)
      }
    }
  }, []) // Chạy một lần khi component mount
}
