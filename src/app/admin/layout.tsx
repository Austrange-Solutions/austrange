import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin Dashboard - Austrange",
  description: "Blog management dashboard for Austrange Solutions",
};

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* <nav className="bg-white dark:bg-gray-800 shadow">
        <div className="container mx-auto px-4">
          <div className="flex justify-between items-center py-4">
            <h1 className="text-xl font-bold">Austrange Admin</h1>
            
          </div>
        </div>
      </nav> */}
      <main className="mt-17 border-t border-gray-200 dark:border-gray-700">
        {children}
      </main>
    </div>
  );
}
