import React from 'react';

/**
 * AwsCloudClubLogoIcon
 * Logo oficial de AWS Cloud Clubs Universidad de Guayaquil
 */
export default function AwsCloudClubLogoIcon({ className = 'w-7 h-7', ...props }) {
  return (
    <img
      src="/images/logos/aws_cloud_club_ug_blue.png"
      alt="AWS Cloud Clubs Universidad de Guayaquil"
      className={`${className} object-contain`}
      loading="lazy"
      {...props}
    />
  );
}
