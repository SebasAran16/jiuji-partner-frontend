import { auth } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export default async function AdminDashboardPage() {
  const session = await auth();

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-100">Admin Dashboard</h1>
        <p className="mt-1 text-gray-400">Manage your jiu-jitsu video library.</p>
      </div>

      <div className="grid gap-6 sm:grid-cols-3">
        <Card className="border-gray-800 bg-gray-900">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-400">Total Videos</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-100">-</p>
          </CardContent>
        </Card>
        <Card className="border-gray-800 bg-gray-900">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-400">Processed</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-100">-</p>
          </CardContent>
        </Card>
        <Card className="border-gray-800 bg-gray-900">
          <CardHeader>
            <CardTitle className="text-sm font-medium text-gray-400">Pending</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-3xl font-bold text-gray-100">-</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
