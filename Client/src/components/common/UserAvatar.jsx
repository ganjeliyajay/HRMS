import React, { useEffect, useState } from "react";
import { getNameInitial, resolveProfileImageUrl } from "../../utils/imageUrl";

/**
 * Renders an employee/user avatar from a Cloudinary URL or legacy path,
 * falling back cleanly to a provided fallback image or initials badge on error/missing image.
 */
const UserAvatar = ({
    src,
    name = "User",
    alt,
    className = "w-10 h-10 rounded-full object-cover border border-gray-200 flex-shrink-0",
    fallbackClassName = "w-10 h-10 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-bold text-sm border border-gray-200 flex-shrink-0",
    fallbackImageUrl = null,
    initialFallback = "E"
}) => {
    const resolvedSrc = resolveProfileImageUrl(src);
    const [imageFailed, setImageFailed] = useState(false);

    useEffect(() => {
        setImageFailed(false);
    }, [resolvedSrc]);

    const displaySrc = !imageFailed && resolvedSrc ? resolvedSrc : fallbackImageUrl;

    if (displaySrc) {
        return (
            <img
                src={displaySrc}
                alt={alt || name}
                onError={() => {
                    if (!imageFailed && resolvedSrc) {
                        setImageFailed(true);
                    }
                }}
                className={className}
            />
        );
    }

    return (
        <div className={fallbackClassName} aria-label={`${name} avatar`}>
            {getNameInitial(name, initialFallback)}
        </div>
    );
};

export default UserAvatar;
