import React from 'react';
import clsx from 'clsx';
import useBaseUrl from '@docusaurus/useBaseUrl';

// Picture in a <Card>. `cardImageUrl` is a path under static/, like '/img/my-image.png'.
// Big pictures fill the width of the card; set a size with `className`, like className="mx-auto w-40".
const CardImage = ({ className, style, cardImageUrl, alt, title }) => {
  const generatedCardImageUrl = useBaseUrl(cardImageUrl);
  return (
    <img
      className={clsx('m-0 block max-w-full', className)}
      style={style}
      src={generatedCardImageUrl}
      alt={alt}
      title={title}
    />
  );
};
export default CardImage;
