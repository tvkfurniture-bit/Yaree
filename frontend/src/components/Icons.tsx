import React from 'react';

interface IconProps {
  size?: number;
  className?: string;
}

const baseSvg = (
  size: number,
  className: string | undefined,
  children: React.ReactNode
) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
  >
    {children}
  </svg>
);

export const IconSearch: React.FC<IconProps> = ({ size = 18, className }) =>
  baseSvg(size, className, (
    <>
      <circle cx="11" cy="11" r="7" />
      <path d="M21 21l-4.35-4.35" />
    </>
  ));

export const IconMapPin: React.FC<IconProps> = ({ size = 18, className }) =>
  baseSvg(size, className, (
    <>
      <path d="M21 10c0 7-9 13-9 13S3 17 3 10a9 9 0 1 1 18 0z" />
      <circle cx="12" cy="10" r="3" />
    </>
  ));

export const IconShieldCheck: React.FC<IconProps> = ({ size = 18, className }) =>
  baseSvg(size, className, (
    <>
      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
      <path d="M9 12l2 2 4-4" />
    </>
  ));

export const IconCalendar: React.FC<IconProps> = ({ size = 18, className }) =>
  baseSvg(size, className, (
    <>
      <rect x="3" y="4" width="18" height="18" rx="2" />
      <path d="M16 2v4M8 2v4M3 10h18" />
    </>
  ));

export const IconClock: React.FC<IconProps> = ({ size = 18, className }) =>
  baseSvg(size, className, (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </>
  ));

export const IconStar: React.FC<IconProps> = ({ size = 16, className }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="currentColor"
    className={className}
    aria-hidden="true"
  >
    <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
  </svg>
);

export const IconBriefcase: React.FC<IconProps> = ({ size = 18, className }) =>
  baseSvg(size, className, (
    <>
      <rect x="2" y="7" width="20" height="14" rx="2" />
      <path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2" />
    </>
  ));

export const IconHome: React.FC<IconProps> = ({ size = 18, className }) =>
  baseSvg(size, className, (
    <>
      <path d="M3 10.5L12 3l9 7.5" />
      <path d="M5 9.5V20h14V9.5" />
    </>
  ));

export const IconLaptop: React.FC<IconProps> = ({ size = 18, className }) =>
  baseSvg(size, className, (
    <>
      <rect x="3" y="4" width="18" height="12" rx="2" />
      <path d="M2 20h20" />
    </>
  ));

export const IconUsers: React.FC<IconProps> = ({ size = 18, className }) =>
  baseSvg(size, className, (
    <>
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </>
  ));

export const IconWallet: React.FC<IconProps> = ({ size = 18, className }) =>
  baseSvg(size, className, (
    <>
      <rect x="2" y="5" width="20" height="14" rx="2" />
      <path d="M16 12h4" />
    </>
  ));

export const IconMenu: React.FC<IconProps> = ({ size = 20, className }) =>
  baseSvg(size, className, (
    <>
      <path d="M3 6h18M3 12h18M3 18h18" />
    </>
  ));

export const IconClose: React.FC<IconProps> = ({ size = 20, className }) =>
  baseSvg(size, className, (
    <>
      <path d="M18 6L6 18M6 6l12 12" />
    </>
  ));

export const IconCheck: React.FC<IconProps> = ({ size = 16, className }) =>
  baseSvg(size, className, <path d="M20 6L9 17l-5-5" />);

export const IconAlert: React.FC<IconProps> = ({ size = 18, className }) =>
  baseSvg(size, className, (
    <>
      <circle cx="12" cy="12" r="10" />
      <path d="M12 8v4M12 16h.01" />
    </>
  ));

export const IconShare: React.FC<IconProps> = ({ size = 17, className }) =>
  baseSvg(size, className, (
    <>
      <circle cx="18" cy="5" r="3" />
      <circle cx="6" cy="12" r="3" />
      <circle cx="18" cy="19" r="3" />
      <path d="M8.59 13.51l6.83 3.98M15.41 6.51l-6.82 3.98" />
    </>
  ));

export const IconQrCode: React.FC<IconProps> = ({ size = 18, className }) =>
  baseSvg(size, className, (
    <>
      <rect x="3" y="3" width="7" height="7" />
      <rect x="14" y="3" width="7" height="7" />
      <rect x="3" y="14" width="7" height="7" />
      <path d="M14 14h3v3h-3zM17 17h4v4h-4zM14 20h2" />
    </>
  ));

export const IconVideo: React.FC<IconProps> = ({ size = 18, className }) =>
  baseSvg(size, className, (
    <>
      <rect x="2" y="6" width="14" height="12" rx="2" />
      <path d="M22 8l-6 4 6 4V8z" />
    </>
  ));

export const IconPlus: React.FC<IconProps> = ({ size = 18, className }) =>
  baseSvg(size, className, <path d="M12 5v14M5 12h14" />);

export const IconSettings: React.FC<IconProps> = ({ size = 18, className }) =>
  baseSvg(size, className, (
    <>
      <circle cx="12" cy="12" r="3" />
      <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </>
  ));

export const IconSparkles: React.FC<IconProps> = ({ size = 18, className }) =>
  baseSvg(size, className, (
    <>
      <path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z" />
    </>
  ));

export const IconWrench: React.FC<IconProps> = ({ size = 18, className }) =>
  baseSvg(size, className, (
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
  ));

export const CategoryIcon: React.FC<{ iconName: string; size?: number }> = ({
  iconName,
  size = 20,
}) => {
  switch (iconName) {
    case 'home':
      return <IconHome size={size} />;
    case 'laptop':
      return <IconLaptop size={size} />;
    case 'briefcase':
      return <IconBriefcase size={size} />;
    case 'wrench':
      return <IconWrench size={size} />;
    case 'video':
      return <IconVideo size={size} />;
    default:
      return <IconSparkles size={size} />;
  }
};
