import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { trpc } from "@/lib/trpc";
import { ArrowLeft, Edit, Save, X, Trash2, Download, Loader2 } from "lucide-react";
import { Link, useLocation, useRoute } from "wouter";
import { toast } from "sonner";

export default function BriefView() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [, params] = useRoute("/brief/:id");
  const briefId = params?.id ? parseInt(params.id) : 0;

  const [isEditing, setIsEditing] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [isExporting, setIsExporting] = useState(false);

  const { data: brief, isLoading } = trpc.briefs.get.useQuery({ id: briefId }, { enabled: briefId > 0 });

  const [editData, setEditData] = useState<any>(null);

  const updateMutation = trpc.briefs.update.useMutation({
    onSuccess: () => {
      toast.success("Brief updated successfully");
      setIsEditing(false);
      window.location.reload();
    },
    onError: (error) => {
      toast.error(error.message || "Failed to update brief");
    },
  });

  const deleteMutation = trpc.briefs.delete.useMutation({
    onSuccess: () => {
      toast.success("Brief deleted");
      setLocation("/briefs");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to delete brief");
    },
  });

  const handleEdit = () => {
    setEditData({ ...brief });
    setIsEditing(true);
  };

  const handleSave = () => {
    if (!editData) return;
    updateMutation.mutate({
      id: briefId,
      data: editData,
    });
  };

  const handleCancel = () => {
    setEditData(null);
    setIsEditing(false);
  };

  const handleDelete = () => {
    deleteMutation.mutate({ id: briefId });
  };

  const handleExportPDF = async () => {
    if (!brief) return;
    
    setIsExporting(true);
    try {
      // Create a formatted document for PDF export
      const content = `
${brief.title}
${"=".repeat(brief.title.length)}

Project: ${brief.projectName || "N/A"}
Status: ${brief.status}
Tier: ${brief.tier}

PROJECT BACKGROUND
${brief.projectBackground || "N/A"}

OBJECTIVES
${brief.objectives || "N/A"}

TARGET AUDIENCE
${brief.targetAudience || "N/A"}

Demographics: ${brief.demographics || "N/A"}
Psychographics: ${brief.psychographics || "N/A"}
Pain Points: ${brief.painPoints || "N/A"}

STRATEGY

Key Insight:
${brief.keyInsight || "N/A"}

Strategic Angle:
${brief.strategicAngle || "N/A"}

Single-Minded Proposition:
${brief.singleMindedProposition || "N/A"}

MESSAGING

Key Messages:
${brief.keyMessages || "N/A"}

Tone of Voice: ${brief.toneOfVoice || "N/A"}

EXECUTION

Deliverables:
${brief.deliverables || "N/A"}

Timeline: ${brief.timeline || "N/A"}
Budget: ${brief.budget || "N/A"}

Stakeholders:
${brief.stakeholders || "N/A"}
`;

      // Create a blob and download
      const blob = new Blob([content], { type: "text/plain" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${brief.projectName || "brief"}-${Date.now()}.txt`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      
      toast.success("Brief exported successfully");
    } catch (error) {
      toast.error("Failed to export brief");
    } finally {
      setIsExporting(false);
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!brief) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-2">Brief Not Found</h2>
          <p className="text-muted-foreground mb-4">The brief you're looking for doesn't exist.</p>
          <Link href="/briefs">
            <Button>Back to Briefs</Button>
          </Link>
        </div>
      </div>
    );
  }

  const currentData = isEditing ? editData : brief;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container flex h-16 items-center justify-between">
          <div className="flex items-center gap-4">
            <Link href="/briefs">
              <Button variant="ghost" size="icon">
                <ArrowLeft className="h-5 w-5" />
              </Button>
            </Link>
            <h1 className="text-xl font-bold line-clamp-1">{brief.title}</h1>
          </div>
          <div className="flex items-center gap-2">
            {isEditing ? (
              <>
                <Button variant="outline" size="sm" onClick={handleCancel} disabled={updateMutation.isPending}>
                  <X className="h-4 w-4 mr-2" />
                  Cancel
                </Button>
                <Button size="sm" onClick={handleSave} disabled={updateMutation.isPending}>
                  {updateMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Save className="h-4 w-4 mr-2" />}
                  Save
                </Button>
              </>
            ) : (
              <>
                <Button variant="outline" size="sm" onClick={handleExportPDF} disabled={isExporting}>
                  {isExporting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : <Download className="h-4 w-4 mr-2" />}
                  Export
                </Button>
                <Button variant="outline" size="sm" onClick={handleEdit}>
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Button>
                <Button variant="outline" size="sm" onClick={() => setShowDeleteDialog(true)}>
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      <div className="container py-12 max-w-4xl">
        <Card>
          <CardHeader>
            <div className="space-y-4">
              {isEditing ? (
                <>
                  <div className="space-y-2">
                    <Label>Title</Label>
                    <Input
                      value={currentData.title}
                      onChange={(e) => setEditData({ ...editData, title: e.target.value })}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label>Status</Label>
                      <Select
                        value={currentData.status}
                        onValueChange={(value) => setEditData({ ...editData, status: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="draft">Draft</SelectItem>
                          <SelectItem value="in_review">In Review</SelectItem>
                          <SelectItem value="approved">Approved</SelectItem>
                          <SelectItem value="archived">Archived</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label>Tier</Label>
                      <Select
                        value={currentData.tier}
                        onValueChange={(value) => setEditData({ ...editData, tier: value })}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="tier1">Tier 1</SelectItem>
                          <SelectItem value="tier2">Tier 2</SelectItem>
                          <SelectItem value="tier3">Tier 3</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </>
              ) : (
                <div className="flex items-center gap-4">
                  <CardTitle className="text-3xl">{currentData.title}</CardTitle>
                  <span
                    className={`text-xs px-3 py-1 rounded-full ${
                      currentData.status === "draft"
                        ? "bg-muted text-muted-foreground"
                        : currentData.status === "in_review"
                          ? "bg-blue-100 text-blue-700"
                          : currentData.status === "approved"
                            ? "bg-green-100 text-green-700"
                            : "bg-gray-100 text-gray-700"
                    }`}
                  >
                    {currentData.status}
                  </span>
                  <span className="text-xs px-3 py-1 rounded-full bg-muted text-muted-foreground">
                    {currentData.tier === "tier1" ? "Tier 1" : currentData.tier === "tier2" ? "Tier 2" : "Tier 3"}
                  </span>
                </div>
              )}
            </div>
          </CardHeader>
          <CardContent className="space-y-8">
            {/* Project Name */}
            <div>
              <h4 className="font-semibold text-lg mb-2">Project Name</h4>
              {isEditing ? (
                <Input
                  value={currentData.projectName || ""}
                  onChange={(e) => setEditData({ ...editData, projectName: e.target.value })}
                />
              ) : (
                <p className="text-muted-foreground">{currentData.projectName || "N/A"}</p>
              )}
            </div>

            {/* Project Background */}
            <div>
              <h4 className="font-semibold text-lg mb-2">Project Background</h4>
              {isEditing ? (
                <Textarea
                  rows={4}
                  value={currentData.projectBackground || ""}
                  onChange={(e) => setEditData({ ...editData, projectBackground: e.target.value })}
                />
              ) : (
                <p className="text-muted-foreground whitespace-pre-wrap">{currentData.projectBackground || "N/A"}</p>
              )}
            </div>

            {/* Objectives */}
            <div>
              <h4 className="font-semibold text-lg mb-2">Objectives</h4>
              {isEditing ? (
                <Textarea
                  rows={4}
                  value={currentData.objectives || ""}
                  onChange={(e) => setEditData({ ...editData, objectives: e.target.value })}
                />
              ) : (
                <p className="text-muted-foreground whitespace-pre-wrap">{currentData.objectives || "N/A"}</p>
              )}
            </div>

            {/* Target Audience Section */}
            <div className="border-t pt-6">
              <h3 className="text-2xl font-bold mb-4">Target Audience</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-lg mb-2">Overview</h4>
                  {isEditing ? (
                    <Textarea
                      rows={3}
                      value={currentData.targetAudience || ""}
                      onChange={(e) => setEditData({ ...editData, targetAudience: e.target.value })}
                    />
                  ) : (
                    <p className="text-muted-foreground whitespace-pre-wrap">{currentData.targetAudience || "N/A"}</p>
                  )}
                </div>
                <div>
                  <h4 className="font-semibold text-lg mb-2">Demographics</h4>
                  {isEditing ? (
                    <Textarea
                      rows={3}
                      value={currentData.demographics || ""}
                      onChange={(e) => setEditData({ ...editData, demographics: e.target.value })}
                    />
                  ) : (
                    <p className="text-muted-foreground whitespace-pre-wrap">{currentData.demographics || "N/A"}</p>
                  )}
                </div>
                <div>
                  <h4 className="font-semibold text-lg mb-2">Psychographics</h4>
                  {isEditing ? (
                    <Textarea
                      rows={3}
                      value={currentData.psychographics || ""}
                      onChange={(e) => setEditData({ ...editData, psychographics: e.target.value })}
                    />
                  ) : (
                    <p className="text-muted-foreground whitespace-pre-wrap">{currentData.psychographics || "N/A"}</p>
                  )}
                </div>
                <div>
                  <h4 className="font-semibold text-lg mb-2">Pain Points</h4>
                  {isEditing ? (
                    <Textarea
                      rows={3}
                      value={currentData.painPoints || ""}
                      onChange={(e) => setEditData({ ...editData, painPoints: e.target.value })}
                    />
                  ) : (
                    <p className="text-muted-foreground whitespace-pre-wrap">{currentData.painPoints || "N/A"}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Strategy Section */}
            <div className="border-t pt-6">
              <h3 className="text-2xl font-bold mb-4">Strategy</h3>
              <div className="space-y-4">
                <div className="bg-primary/5 border-l-4 border-primary p-4 rounded">
                  <h4 className="font-semibold text-lg mb-2">Key Insight</h4>
                  {isEditing ? (
                    <Textarea
                      rows={2}
                      value={currentData.keyInsight || ""}
                      onChange={(e) => setEditData({ ...editData, keyInsight: e.target.value })}
                    />
                  ) : (
                    <p className="text-foreground italic">{currentData.keyInsight || "N/A"}</p>
                  )}
                </div>
                <div>
                  <h4 className="font-semibold text-lg mb-2">Strategic Angle</h4>
                  {isEditing ? (
                    <Textarea
                      rows={3}
                      value={currentData.strategicAngle || ""}
                      onChange={(e) => setEditData({ ...editData, strategicAngle: e.target.value })}
                    />
                  ) : (
                    <p className="text-muted-foreground whitespace-pre-wrap">{currentData.strategicAngle || "N/A"}</p>
                  )}
                </div>
                <div className="bg-primary/5 border-l-4 border-primary p-4 rounded">
                  <h4 className="font-semibold text-lg mb-2">Single-Minded Proposition</h4>
                  {isEditing ? (
                    <Input
                      value={currentData.singleMindedProposition || ""}
                      onChange={(e) => setEditData({ ...editData, singleMindedProposition: e.target.value })}
                    />
                  ) : (
                    <p className="text-foreground font-medium text-lg">{currentData.singleMindedProposition || "N/A"}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Messaging Section */}
            <div className="border-t pt-6">
              <h3 className="text-2xl font-bold mb-4">Messaging</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-lg mb-2">Key Messages</h4>
                  {isEditing ? (
                    <Textarea
                      rows={4}
                      value={currentData.keyMessages || ""}
                      onChange={(e) => setEditData({ ...editData, keyMessages: e.target.value })}
                    />
                  ) : (
                    <p className="text-muted-foreground whitespace-pre-wrap">{currentData.keyMessages || "N/A"}</p>
                  )}
                </div>
                <div>
                  <h4 className="font-semibold text-lg mb-2">Tone of Voice</h4>
                  {isEditing ? (
                    <Input
                      value={currentData.toneOfVoice || ""}
                      onChange={(e) => setEditData({ ...editData, toneOfVoice: e.target.value })}
                    />
                  ) : (
                    <p className="text-muted-foreground">{currentData.toneOfVoice || "N/A"}</p>
                  )}
                </div>
              </div>
            </div>

            {/* Execution Section */}
            <div className="border-t pt-6">
              <h3 className="text-2xl font-bold mb-4">Execution</h3>
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold text-lg mb-2">Deliverables</h4>
                  {isEditing ? (
                    <Textarea
                      rows={3}
                      value={currentData.deliverables || ""}
                      onChange={(e) => setEditData({ ...editData, deliverables: e.target.value })}
                    />
                  ) : (
                    <p className="text-muted-foreground whitespace-pre-wrap">{currentData.deliverables || "N/A"}</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold text-lg mb-2">Timeline</h4>
                    {isEditing ? (
                      <Input
                        value={currentData.timeline || ""}
                        onChange={(e) => setEditData({ ...editData, timeline: e.target.value })}
                      />
                    ) : (
                      <p className="text-muted-foreground">{currentData.timeline || "N/A"}</p>
                    )}
                  </div>
                  <div>
                    <h4 className="font-semibold text-lg mb-2">Budget</h4>
                    {isEditing ? (
                      <Input
                        value={currentData.budget || ""}
                        onChange={(e) => setEditData({ ...editData, budget: e.target.value })}
                      />
                    ) : (
                      <p className="text-muted-foreground">{currentData.budget || "N/A"}</p>
                    )}
                  </div>
                </div>
                <div>
                  <h4 className="font-semibold text-lg mb-2">Stakeholders</h4>
                  {isEditing ? (
                    <Textarea
                      rows={3}
                      value={currentData.stakeholders || ""}
                      onChange={(e) => setEditData({ ...editData, stakeholders: e.target.value })}
                    />
                  ) : (
                    <p className="text-muted-foreground whitespace-pre-wrap">{currentData.stakeholders || "N/A"}</p>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone. This will permanently delete the brief "{brief.title}".
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
