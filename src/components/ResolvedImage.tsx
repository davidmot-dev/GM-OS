import React from 'react';
import { useMediaUrl } from '../hooks/useMediaUrl';
import { sansLeSens, styleDuSens } from '../utils/sensDeLImage';

interface ResolvedImageProps {
    src?: string;
    alt?: string;
    className?: string;
    fallback?: React.ReactNode;
    title?: string;
    style?: React.CSSProperties;
    onError?: React.ReactEventHandler<HTMLImageElement>;
}

/**
 * A component that resolves a Media Hub ID (m-xxxx) or a direct URL
 * and renders an <img> tag.
 */
export const ResolvedImage: React.FC<ResolvedImageProps> = ({ 
    src, 
    alt = "", 
    className, 
    fallback,
    title,
    style,
    onError
}) => {
    const resolvedUrl = useMediaUrl(src && sansLeSens(src));

    if (!resolvedUrl && fallback) {
        return <div className={className}>{fallback}</div>;
    }

    return (
        <img 
            src={resolvedUrl || undefined} 
            alt={alt} 
            className={className} 
            title={title || alt}
            style={{ ...style, ...styleDuSens(src) }}
            onError={onError}
        />
    );
};
