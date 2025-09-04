import React, { useState } from 'react';

interface VideoBackgroundProps {
  videoUrl: string;
  fallbackImage?: string;
}

const VideoBackground: React.FC<VideoBackgroundProps> = ({ videoUrl, fallbackImage }) => {
  const [videoError, setVideoError] = useState(false);

  return (
    <div className="absolute inset-0 w-full h-full">
      {videoError ? (
        fallbackImage && (
          <img
            src={fallbackImage}
            alt="Background"
            className="absolute inset-0 w-full h-full object-cover"
          />
        )
      ) : (
        <video
          autoPlay
          muted
          loop
          playsInline
          className="absolute inset-0 w-full h-full object-cover"
          onError={() => setVideoError(true)}
        >
          <source src={videoUrl} type="video/mp4" />
        </video>
      )}
    </div>
  );
};

export default VideoBackground;