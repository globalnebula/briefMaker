import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { trpc } from "@/lib/trpc";
import { Sparkles, Loader2, ArrowLeft } from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

export default function CreateBrief() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<"form" | "generating" | "preview">("form");

  const [formData, setFormData] = useState({
    projectName: "",
    productDescription: "",
    targetAudienceDescription: "",
    objectives: "",
    tier: "tier1" as "tier1" | "tier2" | "tier3",
  });

  const [generatedBrief, setGeneratedBrief] = useState<any>(null);

  const generateMutation = trpc.briefs.generateFromScratch.useMutation({
    onSuccess: (data) => {
      setGeneratedBrief(data);
      setStep("preview");
      toast.success("Brief generated successfully!");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to generate brief");
      setStep("form");
    },
  });

  const createMutation = trpc.briefs.create.useMutation({
    onSuccess: (data) => {
      toast.success("Brief saved!");
      setLocation(`/brief/${data.id}`);
    },
    onError: (error) => {
      toast.error(error.message || "Failed to save brief");
    },
  });

  const handleGenerate = () => {
    if (!formData.projectName || !formData.productDescription || !formData.targetAudienceDescription || !formData.objectives) {
      toast.error("Please fill in all required fields");
      return;
    }

    setStep("generating");
    generateMutation.mutate(formData);
  };

  const handleSave = () => {
    if (!generatedBrief) return;

    createMutation.mutate({
      title: generatedBrief.projectName,
      tier: formData.tier,
      projectName: generatedBrief.projectName,
      projectBackground: generatedBrief.projectBackground,
      objectives: generatedBrief.objectives,
      targetAudience: generatedBrief.targetAudience,
      demographics: generatedBrief.demographics,
      psychographics: generatedBrief.psychographics,
      painPoints: generatedBrief.painPoints,
      keyInsight: generatedBrief.keyInsight,
      strategicAngle: generatedBrief.strategicAngle,
      singleMindedProposition: generatedBrief.singleMindedProposition,
      keyMessages: generatedBrief.keyMessages,
      toneOfVoice: generatedBrief.toneOfVoice,
      deliverables: generatedBrief.deliverables,
      stakeholders: generatedBrief.stakeholders,
      status: "draft",
    });
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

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
              <Sparkles className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold">Create Brief</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-12 max-w-4xl">
        {step === "form" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl">Let's Create Your Brief</CardTitle>
              <CardDescription className="text-base">
                Answer a few questions and our AI will generate a comprehensive advertising brief with insights,
                strategic angles, and propositions.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="projectName">
                  Project Name <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="projectName"
                  placeholder="e.g., Summer Campaign 2025"
                  value={formData.projectName}
                  onChange={(e) => setFormData({ ...formData, projectName: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="tier">Brief Type</Label>
                <Select value={formData.tier} onValueChange={(value: any) => setFormData({ ...formData, tier: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="tier1">Tier 1 - Full Campaign (Highly Conceptual)</SelectItem>
                    <SelectItem value="tier2">Tier 2 - Execution of Previous Work</SelectItem>
                    <SelectItem value="tier3">Tier 3 - Edits & Revisions</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="productDescription">
                  Product/Service Description <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="productDescription"
                  placeholder="Describe your product or service, its features, and benefits..."
                  rows={4}
                  value={formData.productDescription}
                  onChange={(e) => setFormData({ ...formData, productDescription: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="targetAudienceDescription">
                  Target Audience <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="targetAudienceDescription"
                  placeholder="Who is your target audience? Include demographics, behaviors, attitudes..."
                  rows={4}
                  value={formData.targetAudienceDescription}
                  onChange={(e) => setFormData({ ...formData, targetAudienceDescription: e.target.value })}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="objectives">
                  Campaign Objectives <span className="text-destructive">*</span>
                </Label>
                <Textarea
                  id="objectives"
                  placeholder="What do you want to achieve? Be specific about goals and success metrics..."
                  rows={4}
                  value={formData.objectives}
                  onChange={(e) => setFormData({ ...formData, objectives: e.target.value })}
                />
              </div>

              <Button onClick={handleGenerate} size="lg" className="w-full gap-2">
                <Sparkles className="h-5 w-5" />
                Generate Brief with AI
              </Button>
            </CardContent>
          </Card>
        )}

        {step === "generating" && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-20">
              <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
              <h3 className="text-2xl font-bold mb-2">Generating Your Brief...</h3>
              <p className="text-muted-foreground text-center max-w-md">
                Our AI is analyzing your inputs and crafting a comprehensive brief with insights, strategic angles, and
                compelling propositions.
              </p>
            </CardContent>
          </Card>
        )}

        {step === "preview" && generatedBrief && (
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="text-3xl mb-2">{generatedBrief.projectName}</CardTitle>
                    <CardDescription>Review your AI-generated brief</CardDescription>
                  </div>
                  <Button onClick={handleSave} disabled={createMutation.isPending}>
                    {createMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                    Save Brief
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="space-y-8">
                <div>
                  <h4 className="font-semibold text-lg mb-2">Project Background</h4>
                  <p className="text-muted-foreground whitespace-pre-wrap">{generatedBrief.projectBackground}</p>
                </div>

                <div>
                  <h4 className="font-semibold text-lg mb-2">Objectives</h4>
                  <p className="text-muted-foreground whitespace-pre-wrap">{generatedBrief.objectives}</p>
                </div>

                <div className="border-t pt-6">
                  <h3 className="text-2xl font-bold mb-4">Target Audience</h3>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-lg mb-2">Overview</h4>
                      <p className="text-muted-foreground whitespace-pre-wrap">{generatedBrief.targetAudience}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg mb-2">Demographics</h4>
                      <p className="text-muted-foreground whitespace-pre-wrap">{generatedBrief.demographics}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg mb-2">Psychographics</h4>
                      <p className="text-muted-foreground whitespace-pre-wrap">{generatedBrief.psychographics}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg mb-2">Pain Points</h4>
                      <p className="text-muted-foreground whitespace-pre-wrap">{generatedBrief.painPoints}</p>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h3 className="text-2xl font-bold mb-4">Strategy</h3>
                  <div className="space-y-4">
                    <div className="bg-primary/5 border-l-4 border-primary p-4 rounded">
                      <h4 className="font-semibold text-lg mb-2">Key Insight</h4>
                      <p className="text-foreground italic">{generatedBrief.keyInsight}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg mb-2">Strategic Angle</h4>
                      <p className="text-muted-foreground whitespace-pre-wrap">{generatedBrief.strategicAngle}</p>
                    </div>
                    <div className="bg-primary/5 border-l-4 border-primary p-4 rounded">
                      <h4 className="font-semibold text-lg mb-2">Single-Minded Proposition</h4>
                      <p className="text-foreground font-medium text-lg">{generatedBrief.singleMindedProposition}</p>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h3 className="text-2xl font-bold mb-4">Messaging</h3>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-lg mb-2">Key Messages</h4>
                      <p className="text-muted-foreground whitespace-pre-wrap">{generatedBrief.keyMessages}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg mb-2">Tone of Voice</h4>
                      <p className="text-muted-foreground whitespace-pre-wrap">{generatedBrief.toneOfVoice}</p>
                    </div>
                  </div>
                </div>

                <div className="border-t pt-6">
                  <h3 className="text-2xl font-bold mb-4">Execution</h3>
                  <div className="space-y-4">
                    <div>
                      <h4 className="font-semibold text-lg mb-2">Deliverables</h4>
                      <p className="text-muted-foreground whitespace-pre-wrap">{generatedBrief.deliverables}</p>
                    </div>
                    <div>
                      <h4 className="font-semibold text-lg mb-2">Stakeholders</h4>
                      <p className="text-muted-foreground whitespace-pre-wrap">{generatedBrief.stakeholders}</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-4">
              <Button variant="outline" onClick={() => setStep("form")} className="flex-1">
                Start Over
              </Button>
              <Button onClick={handleSave} disabled={createMutation.isPending} className="flex-1">
                {createMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                Save Brief
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
