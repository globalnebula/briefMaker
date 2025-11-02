import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { FileText, Search, Sparkles, Upload, Loader2, ArrowLeft, Plus } from "lucide-react";
import { Link, useLocation } from "wouter";
import { formatDistanceToNow } from "date-fns";

export default function BriefsList() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { data: briefs, isLoading } = trpc.briefs.list.useQuery();
  
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [tierFilter, setTierFilter] = useState<string>("all");

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const filteredBriefs = briefs?.filter((brief) => {
    const matchesSearch =
      searchQuery === "" ||
      brief.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      brief.projectName?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || brief.status === statusFilter;
    const matchesTier = tierFilter === "all" || brief.tier === tierFilter;

    return matchesSearch && matchesStatus && matchesTier;
  });

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/dashboard">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <div className="flex items-center gap-2">
              <FileText className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold">All Briefs</h1>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link href="/create">
              <Button variant="outline" size="sm">
                <Sparkles className="h-4 w-4 mr-2" />
                Create New
              </Button>
            </Link>
            <Link href="/upload">
              <Button variant="outline" size="sm">
                <Upload className="h-4 w-4 mr-2" />
                Upload
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <div className="container py-12">
        {/* Filters */}
        <div className="mb-8 space-y-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search briefs..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="in_review">In Review</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
            <Select value={tierFilter} onValueChange={setTierFilter}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Tier" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Tiers</SelectItem>
                <SelectItem value="tier1">Tier 1</SelectItem>
                <SelectItem value="tier2">Tier 2</SelectItem>
                <SelectItem value="tier3">Tier 3</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Briefs Grid */}
        {isLoading ? (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
          </div>
        ) : filteredBriefs && filteredBriefs.length === 0 ? (
          <Card className="border-dashed">
            <CardContent className="flex flex-col items-center justify-center py-12">
              <FileText className="h-12 w-12 text-muted-foreground mb-4" />
              <p className="text-muted-foreground text-center mb-4">
                {searchQuery || statusFilter !== "all" || tierFilter !== "all"
                  ? "No briefs match your filters"
                  : "No briefs yet. Create your first one!"}
              </p>
              {!searchQuery && statusFilter === "all" && tierFilter === "all" && (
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
              )}
            </CardContent>
          </Card>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBriefs?.map((brief) => (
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
                    <div className="flex flex-col items-end gap-1">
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
                      <span className="text-xs text-muted-foreground">
                        {brief.tier === "tier1" ? "Tier 1" : brief.tier === "tier2" ? "Tier 2" : "Tier 3"}
                      </span>
                    </div>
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
  );
}
