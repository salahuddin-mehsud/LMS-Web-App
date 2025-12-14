import cloudinary, { uploadToCloudinary, deleteFromCloudinary } from '../config/cloudinary.js';

class CloudinaryService {
    // Upload single image
    static async uploadImage(file, folder = 'school-management') {
        try {
            if (!file || !file.path) {
                throw new Error('No file provided');
            }

            const result = await uploadToCloudinary(file.path, folder);
            
            return {
                success: true,
                url: result.url,
                public_id: result.public_id,
                format: result.format,
                bytes: result.bytes
            };
        } catch (error) {
            console.error('Cloudinary upload error:', error);
            throw new Error(`Image upload failed: ${error.message}`);
        }
    }

    // Upload multiple images
    static async uploadImages(files, folder = 'school-management') {
        try {
            if (!files || !Array.isArray(files)) {
                throw new Error('No files provided');
            }

            const uploadPromises = files.map(file => 
                uploadToCloudinary(file.path, folder)
            );

            const results = await Promise.all(uploadPromises);
            
            return results.map(result => ({
                url: result.url,
                public_id: result.public_id,
                format: result.format,
                bytes: result.bytes
            }));
        } catch (error) {
            console.error('Cloudinary multiple upload error:', error);
            throw new Error(`Images upload failed: ${error.message}`);
        }
    }

    // Upload document
    static async uploadDocument(file, folder = 'school-management/documents') {
        try {
            if (!file || !file.path) {
                throw new Error('No file provided');
            }

            const result = await uploadToCloudinary(file.path, folder);
            
            return {
                success: true,
                url: result.url,
                public_id: result.public_id,
                format: result.format,
                bytes: result.bytes
            };
        } catch (error) {
            console.error('Cloudinary document upload error:', error);
            throw new Error(`Document upload failed: ${error.message}`);
        }
    }

    // Delete file from Cloudinary
    static async deleteFile(publicId) {
        try {
            if (!publicId) {
                throw new Error('No public ID provided');
            }

            await deleteFromCloudinary(publicId);
            
            return {
                success: true,
                message: 'File deleted successfully'
            };
        } catch (error) {
            console.error('Cloudinary delete error:', error);
            throw new Error(`File deletion failed: ${error.message}`);
        }
    }

    // Delete multiple files
    static async deleteFiles(publicIds) {
        try {
            if (!publicIds || !Array.isArray(publicIds)) {
                throw new Error('No public IDs provided');
            }

            const deletePromises = publicIds.map(publicId => 
                deleteFromCloudinary(publicId)
            );

            await Promise.all(deletePromises);
            
            return {
                success: true,
                message: 'Files deleted successfully'
            };
        } catch (error) {
            console.error('Cloudinary multiple delete error:', error);
            throw new Error(`Files deletion failed: ${error.message}`);
        }
    }

    // Get image URL with transformations
    static getTransformedUrl(publicId, transformations = {}) {
        if (!publicId) return null;

        const defaultTransformations = {
            width: 500,
            height: 500,
            crop: 'fill',
            quality: 'auto',
            fetch_format: 'auto'
        };

        const finalTransformations = { ...defaultTransformations, ...transformations };
        
        return cloudinary.url(publicId, finalTransformations);
    }

    // Extract public ID from Cloudinary URL
    static extractPublicId(url) {
        if (!url) return null;
        
        const matches = url.match(/\/upload\/(?:v\d+\/)?(.+?)\./);
        return matches ? matches[1] : null;
    }
}

export default CloudinaryService;