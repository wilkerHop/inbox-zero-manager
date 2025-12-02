import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { auth, signIn } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function Home() {
  const session = await auth();

  if (session) {
    redirect("/dashboard");
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-3xl font-bold">Inbox Zero Manager</CardTitle>
          <CardDescription className="text-lg">
            Organize and manage 15,000+ unread emails with intelligent clustering
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <h3 className="font-semibold">Features:</h3>
            <ul className="list-disc list-inside text-sm text-muted-foreground space-y-1">
              <li>Automatically cluster emails by sender domain</li>
              <li>Handle thousands of emails efficiently with virtual scrolling</li>
              <li>Batch delete with simulation mode for safety</li>
              <li>Rate-limited API calls respect Google's quotas</li>
            </ul>
          </div>

          <form
            action={async () => {
              "use server";
              await signIn("google", { redirectTo: "/dashboard" });
            }}
          >
            <Button type="submit" className="w-full" size="lg">
              Sign in with Google
            </Button>
          </form>

          <p className="text-xs text-center text-muted-foreground">
            We&apos;ll need access to your Gmail to fetch and manage emails.
            Your data is never stored on our servers.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
