import React from 'react';

const BackgroundImage = ({ src }) => {
  return (
    <img
      src={src}
      alt="background"
      className="absolute inset-0 w-full h-full object-cover z-0"
    />
  );
};

export default BackgroundImage;
