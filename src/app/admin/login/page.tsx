import { AdminLogin } from "@/components/admin/AdminLogin";

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ setup?: string }> }) {
  const params = await searchParams;
  return <AdminLogin setupState={params.setup ?? ""} />;
}
