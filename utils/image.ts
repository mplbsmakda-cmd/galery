
export interface TransformOptions {
    width?: number;
    height?: number;
    quality?: number;
    resize?: 'cover' | 'contain' | 'fill';
}

/**
 * Generates a Supabase Storage transformed image URL.
 * @param imageUrl The original image URL from Supabase Storage.
 * @param options The transformation options.
 * @returns The transformed image URL.
 */
export const getTransformedImageUrl = (imageUrl: string, options: TransformOptions): string => {
    if (!imageUrl) return '';
    
    // The render API URL structure is different from the public URL structure.
    // We need to ensure we're using the correct path for transformations.
    // public URL: https://[project_ref].supabase.co/storage/v1/object/public/[bucket]/[path]
    // render URL: https://[project_ref].supabase.co/storage/v1/render/image/public/[bucket]/[path]
    const url = new URL(imageUrl);
    const pathSegments = url.pathname.split('/');
    
    // Check if it's already a render path
    if (pathSegments.includes('render')) {
        // Already a render URL, just append new options if needed
        Object.entries(options).forEach(([key, value]) => {
            url.searchParams.set(key, String(value));
        });
        return url.toString();
    }
    
    // Find the 'object' segment and replace it with 'render/image'
    const objectIndex = pathSegments.indexOf('object');
    if (objectIndex === -1) {
        // URL format not recognized, return original
        return imageUrl;
    }
    
    pathSegments.splice(objectIndex, 1, 'render', 'image');
    url.pathname = pathSegments.join('/');

    const params = new URLSearchParams();
    if (options.width) params.append('width', options.width.toString());
    if (options.height) params.append('height', options.height.toString());
    if (options.quality) params.append('quality', options.quality.toString());
    if (options.resize) params.append('resize', options.resize);

    url.search = params.toString();
    
    return url.toString();
};
