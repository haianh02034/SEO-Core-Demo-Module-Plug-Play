import api from '@/lib/api'

export interface MediaFile {
  id: number
  user_id: number
  filename: string
  original_name: string
  mime_type: string
  size: number
  url: string
  thumbnail_url?: string
  storage_path: string
  created_at: string
}

export const mediaService = {
  uploadFile: async (file: File, onProgress?: (progress: number) => void): Promise<MediaFile> => {
    const formData = new FormData()
    formData.append('file', file)

    const response = await api.post('/media/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total && onProgress) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total)
          onProgress(progress)
        }
      },
    })

    return response.data
  },

  getFile: async (id: number): Promise<MediaFile> => {
    const response = await api.get(`/media/${id}`)
    return response.data
  },

  deleteFile: async (id: number): Promise<void> => {
    await api.delete(`/media/${id}`)
  },
}
