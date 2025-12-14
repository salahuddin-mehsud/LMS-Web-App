import { useState } from 'react'
import api from '../utils/api.js'
import toast from 'react-hot-toast'

const FileUpload = ({ 
  onUploadComplete, 
  accept = 'image/*',
  maxSizeMB = 5,
  label = 'Upload File',
  buttonText = 'Choose File'
}) => {
  const [uploading, setUploading] = useState(false)
  const [preview, setPreview] = useState(null)

  const handleFileChange = async (event) => {
    const file = event.target.files[0]
    if (!file) return

    // Check file size
    if (file.size > maxSizeMB * 1024 * 1024) {
      toast.error(`File size must be less than ${maxSizeMB}MB`)
      return
    }

    // Preview for images
    if (file.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onloadend = () => {
        setPreview(reader.result)
      }
      reader.readAsDataURL(file)
    }

    // Upload to backend
    await uploadFile(file)
  }

  const uploadFile = async (file) => {
    setUploading(true)
    
    try {
      const formData = new FormData()
      formData.append('file', file)

      const response = await api.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      const { url } = response.data.data
      
      if (onUploadComplete) {
        onUploadComplete(url)
      }
      
      toast.success('File uploaded successfully')
    } catch (error) {
      toast.error(error.response?.data?.message || 'Upload failed')
    } finally {
      setUploading(false)
    }
  }

  const triggerFileInput = () => {
    document.getElementById('file-upload').click()
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center space-x-4">
        <button
          type="button"
          onClick={triggerFileInput}
          disabled={uploading}
          className={`
            px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium 
            text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 
            focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50
          `}
        >
          {uploading ? 'Uploading...' : buttonText}
        </button>
        <span className="text-sm text-gray-500">
          {label} (Max {maxSizeMB}MB)
        </span>
      </div>

      <input
        id="file-upload"
        type="file"
        accept={accept}
        onChange={handleFileChange}
        className="hidden"
      />

      {preview && file.type.startsWith('image/') && (
        <div className="mt-4">
          <p className="text-sm text-gray-500 mb-2">Preview:</p>
          <img
            src={preview}
            alt="Preview"
            className="h-32 w-32 object-cover rounded-lg border"
          />
        </div>
      )}
    </div>
  )
}

export default FileUpload