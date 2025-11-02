import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { FileText, Plus, Sparkles, Upload, Loader2 } from "lucide-react";
import { Link, useLocation } from "wouter";
import { formatDistanceToNow } from "date-fns";

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { data: briefs, isLoading } = trpc.briefs.list.useQuery();

  if (authLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const recentBriefs = briefs?.slice(0, 6) || [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            <h1 className="text-xl font-bold">AdBrief Studio</h1>
          </div>
          <nav className="flex items-center gap-4">
            <Link href="/briefs">
              <Button variant="ghost">All Briefs</Button>
            </Link>
            <Link href="/insights">
              <Button variant="ghost">Insights</Button>
            </Link>
          </nav>
        </div>
      </header>

      <div className="container py-12">
        {/* Welcome Section */}
        <div className="mb-12">
          <h2 className="text-3xl font-bold mb-2">Welcome back, {user.name || "Strategist"}</h2>
          <p className="text-muted-foreground text-lg">Create your next world-class advertising brief</p>
        </div>

        {/* Quick Actions */}
        <div className="grid md:grid-cols-2 gap-6 mb-12">
          <Card className="border-2 border-primary/20 hover:border-primary/50 transition-colors cursor-pointer group">
            <Link href="/create">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <Sparkles className="h-6 w-6 text-primary" />
                  </div>
                  <Plus className="h-5 w-5 text-muted-foreground" />
                </div>
                <CardTitle className="text-2xl">Start from Scratch</CardTitle>
                <CardDescription className="text-base">
                  Answer a few questions and let AI generate a comprehensive brief with insights, angles, and
                  propositions
                </CardDescription>
              </CardHeader>
            </Link>
          </Card>

          <Card className="border-2 border-primary/20 hover:border-primary/50 transition-colors cursor-pointer group">
            <Link href="/upload">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                    <Upload className="h-6 w-6 text-primary" />
                  </div>
                  <Plus className="h-5 w-5 text-muted-foreground" />
                </div>
                <CardTitle className="text-2xl">Upload & Enhance</CardTitle>
                <CardDescription className="text-base">
                  Have a rough brief? Upload it and AI will transform it into a polished, professional document
                </CardDescription>
              </CardHeader>
            </Link>
          </Card>
        </div>

        {/* Recent Briefs */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold">Recent Briefs</h3>
            {briefs && briefs.length > 0 && (
              <Link href="/briefs">
                <Button variant="ghost">View All</Button>
              </Link>
            )}
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : recentBriefs.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground text-center mb-4">No briefs yet. Create your first one!</p>
                <div className="flex gap-4">
                  <Link href="/create">
                    <Button>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Start from Scratch
                    </Button>
                  </Link>
                  <Link href="/upload">
                    <Button variant="outline">
                      <Upload className="h-4 w-4 mr-2" />
                      Upload Brief
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentBriefs.map((brief) => (
                <Card
                  key={brief.id}
                  className="hover:border-primary/50 transition-colors cursor-pointer"
                  onClick={() => setLocation(`/brief/${brief.id}`)}
                >
                  <CardHeader>
                    <div className="flex items-start justify-between mb-2">
                      <div className="h-10 w-10 rounded-lg bg-primary/10 flex items-center justify-center">
                        <FileText className="h-5 w-5 text-primary" />
                      </div>
                      <span
                        className={`text-xs px-2 py-1 rounded-full ${
                          brief.status === "draft"
                            ? "bg-muted text-muted-foreground"
                            : brief.status === "in_review"
                              ? "bg-blue-100 text-blue-700"
                              : brief.status === "approved"
                                ? "bg-green-100 text-green-700"
                                : "bg-gray-100 text-gray-700"
                        }`}
                      >
                        {brief.status}
                      </span>
                    </div>
                    <CardTitle className="line-clamp-2">{brief.title}</CardTitle>
                    <CardDescription className="line-clamp-2">
                      {brief.projectName || "No project name"}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Updated {formatDistanceToNow(new Date(brief.updatedAt), { addSuffix: true })}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
