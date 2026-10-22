import React from 'react';

export default function MeetupIcon({ className = 'w-5 h-5', ...props }) {
  return (
    <img
      src="/images/meetup_logo.png"
      alt="Meetup"
      className={`object-contain select-none ${className}`}
      loading="lazy"
      {...props}
    />
  );
}
