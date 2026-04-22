import DashboardLayout from '@/components/layout/DashboardLayout'
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'

export default function SettingsPage() {
  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">Settings</h1>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1">Configure your profile and system preferences.</p>
        </div>

        <div className="grid gap-6 max-w-2xl">
          <Card className="border-zinc-200 dark:border-zinc-800">
            <CardHeader>
              <CardTitle className="text-lg">Profile Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Full Name</Label>
                <Input defaultValue="John Doe" />
              </div>
              <div className="space-y-2">
                <Label>Email Address</Label>
                <Input defaultValue="john@example.com" readOnly className="bg-zinc-100" />
              </div>
              <div className="space-y-2">
                <Label>Role</Label>
                <Input defaultValue="Admin" readOnly className="bg-zinc-100" />
              </div>
              <Button>Save Profile</Button>
            </CardContent>
          </Card>

           <Card className="border-zinc-200 dark:border-zinc-800">
            <CardHeader>
              <CardTitle className="text-lg">Security</CardTitle>
            </CardHeader>
            <CardContent>
              <Button variant="outline">Reset Password</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  )
}
