import DashboardNavbar from "@/components/DashboardNavbar";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <DashboardNavbar />
      {children}
    </>
  );
}