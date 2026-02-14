import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Users, Info } from 'lucide-react';

export function UsersSection() {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Users className="h-5 w-5" />
          Access Control
        </CardTitle>
        <CardDescription>User authentication and authorization information</CardDescription>
      </CardHeader>
      <CardContent>
        <Alert>
          <Info className="h-4 w-4" />
          <AlertDescription>
            This application uses Internet Identity for secure authentication. Users are automatically assigned roles
            based on their permissions. The first user to log in becomes an administrator with full access to manage
            medicines, inventory, and transactions.
          </AlertDescription>
        </Alert>
      </CardContent>
    </Card>
  );
}
