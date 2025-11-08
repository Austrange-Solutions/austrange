# Austrange Solutions - Official Website

<p align="center">
  <img src="public/Austrange Logo.png" alt="Austrange Logo" width="120" />
</p>

## About Austrange

Austrange Solutions is a tech innovation company with a mission to create accessible, inclusive technologies that solve real-world problems and improve quality of life. Our flagship product E-Kaathi is a smart blind stick designed to assist visually impaired individuals.

## Website Overview

This repository contains the official website codebase for Austrange Solutions Pvt. Ltd. The website showcases our mission, products, team, and impact.

### Key Features

- **Responsive Design** - Works seamlessly across all device sizes
- **Dark/Light Mode** - Complete theme toggling with persistent settings
- **Modern UI Effects** - Glassmorphism, gradient animations, and micro-interactions
- **Performance Optimized** - Fast load times and smooth animations
- **Accessibility First** - Built with inclusive design principles
- **SEO Ready** - Properly structured for search engine visibility

## Technology Stack

- **Framework**: [Next.js](https://nextjs.org/) with App Router
- **Styling**: [Tailwind CSS](https://tailwindcss.com/) with custom UI components
- **Animation**: [Framer Motion](https://www.framer.com/motion/) for smooth transitions
- **UI Components**:
  - Custom Magic UI components
  - Floating UI elements
  - Shimmer effects
  - Interactive cards
- **Icons**: [Lucide Icons](https://lucide.dev/)
- **Fonts**: [Geist Font](https://vercel.com/font) from Vercel
- **Form Handling**: React Hook Form
- **Theme Management**: next-themes

## Project Structure

```
src/
├── app/                  # Next.js App Router
├── components/           # React components
│   ├── Footer/           # Footer components
│   ├── Hero/             # Hero section components
│   ├── magicui/          # Custom UI components with animations
│   ├── Navbar/           # Navigation components
│   ├── Sections/         # Page content sections
│   ├── theme-provider.tsx# Theme provider component
│   └── ui/               # Base UI components
├── lib/                  # Utility functions
```

## Main Sections

1. **Hero** - Introduction to Austrange with eye-catching animations
2. **About** - Company overview, vision, and mission
3. **Product** - Details about E-Kaathi smart blind stick
4. **Impact** - Social impact metrics and sustainable development goals alignment
5. **Team** - Introduction to the founding team members
6. **R&D** - Overview of research and development initiatives
7. **Collaborate** - Partnership opportunities and collaboration models
8. **News** - Latest updates and events
9. **Contact** - Contact information and message form

## Custom UI Components

- **ShimmerButton** - Buttons with shimmering gradient effects
- **MagicCard** - Cards with interactive hover effects
- **AnimatedGradientText** - Text with animated gradient effects
- **TracingBeam** - Visual element that traces user's scroll path
- **HoverBorderGradient** - Borders that animate on hover
- **LineShadowText** - Text with dynamic line shadow animations
- **AuroraText** - Text with aurora-like animation effects

## Getting Started

### Prerequisites

- Node.js 18.x or later
- npm or yarn package manager

### Installation

1. Clone the repository
   ```bash
   git clone https://github.com/austrange/website.git
   cd austrange
   ```

2. Install dependencies
   ```bash
   npm install
   # or
   yarn install
   ```

3. Run the development server
   ```bash
   npm run dev
   # or
   yarn dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser to see the site

## Deployment

The site is configured for easy deployment on Vercel or any Next.js-compatible hosting platform.

```bash
npm run build
# or
yarn build
```

## S3 image uploads (admin)

This project now supports uploading blog images to an S3 bucket under the folder `austrange-blogs` using a presigned PUT flow.

Required environment variables (set these in your deployment or .env):
This project supports a presigned PUT flow for uploads. Uploaded objects are stored under the S3 prefix you configure (default: `austrange-blogs/`).

Required environment variables (set these in your deployment or .env):

- S3_REGION or AWS_REGION (e.g. `ap-south-1`)
- S3_BUCKET (or S3_BUCKET_NAME)
- S3_PREFIX (optional — defaults to `austrange-blogs/`)
- AWS_ACCESS_KEY_ID
- AWS_SECRET_ACCESS_KEY
- ADMIN_API_TOKEN (server-side secret)
- NEXT_PUBLIC_ADMIN_API_TOKEN (optional — used by the admin UI in development to call presign/upload endpoints)

Optional CDN configuration:

- CLOUDFRONT_DOMAIN (optional) — if set, presign responses will return public URLs using your CloudFront domain (e.g. `https://<CLOUDFRONT_DOMAIN>/<key>`). If not set, the presign response will return the standard S3 URL.

Admin API endpoints are protected by the `ADMIN_API_TOKEN` value. The admin UI uses `NEXT_PUBLIC_ADMIN_API_TOKEN` to include the token when requesting presigned URLs. For production, prefer a proper authentication mechanism instead of exposing tokens to the client.

Note about S3 ACLs and public access
-----------------------------------

- If your bucket has Object Ownership set to "Bucket owner enforced", S3 disallows ACLs and any request that includes an `ACL` (for example `public-read`) will fail with the error: `AccessControlListNotSupported`.
- To fix this safely you should remove the `ACL` from presigned uploads (we do that in the code). Then make objects publicly readable either by:
  - adding a bucket policy that allows public read for the upload prefix (recommended only if you want public objects), or
  - configuring CloudFront in front of the bucket and use CloudFront to serve objects (recommended for production). If you use CloudFront, keep `CLOUDFRONT_DOMAIN` set so admin UI returns CloudFront URLs.

If you're testing locally and seeing `AccessControlListNotSupported`, don't enable ACLs on the bucket — instead use a bucket policy or CloudFront as above.

## Contributing

If you'd like to contribute to this project, please follow these steps:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Make your changes
4. Commit your changes (`git commit -m 'Add some amazing feature'`)
5. Push to the branch (`git push origin feature/amazing-feature`)
6. Open a Pull Request

## Contact

- Email: [contact.austrange@gmail.com](mailto:contact.austrange@gmail.com)
- Phone: +91 9322871984 / +91 8433887840
- Website: [www.austrange.com](https://www.austrange.com)
- Social Media:
  - [LinkedIn](https://www.linkedin.com/company/austrange-solutions/)
  - [Instagram](https://www.instagram.com/austrangesolutions)
  - [Facebook](https://www.facebook.com/profile.php?id=61575298985988)

## License

This project is proprietary. All rights reserved by Austrange Solutions Pvt. Ltd.

---

© 2024 Austrange Solutions Pvt. Ltd.
