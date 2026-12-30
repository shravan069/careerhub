import './globals.css';

export const metadata = {
  title: 'CareerHub — Find your next role',
  description:
    'CareerHub connects candidates and recruiters: search jobs, apply with your resume, and track every application in one place.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen">{children}</body>
    </html>
  );
}
