import { useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { trpc } from "@/lib/trpc";
import { Upload, Loader2, ArrowLeft, Sparkles } from "lucide-react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

export default function UploadBrief() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const [step, setStep] = useState<"upload" | "enhancing" | "preview">("upload");

  const [briefContent, setBriefContent] = useState("");
  const [generatedBrief, setGeneratedBrief] = useState<any>(null);

  const enhanceMutation = trpc.briefs.enhanceBrief.useMutation({
    onSuccess: (data) => {
      setGeneratedBrief(data);
      setStep("preview");
      toast.success("Brief enhanced successfully!");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to enhance brief");
      setStep("upload");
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

  const handleEnhance = () => {
    if (!briefContent.trim()) {
      toast.error("Please paste your brief content");
      return;
    }

    setStep("enhancing");
    enhanceMutation.mutate({ briefContent });
  };

  const handleSave = () => {
    if (!generatedBrief) return;

    createMutation.mutate({
      title: generatedBrief.projectName,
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
              <Upload className="h-6 w-6 text-primary" />
              <h1 className="text-xl font-bold">Upload & Enhance</h1>
            </div>
          </div>
        </div>
      </header>

      <div className="container py-12 max-w-4xl">
        {step === "upload" && (
          <Card>
            <CardHeader>
              <CardTitle className="text-3xl">Enhance Your Brief</CardTitle>
              <CardDescription className="text-base">
                Paste your rough brief below and our AI will transform it into a polished, professional document with
                strategic depth, insights, and compelling propositions.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="briefContent">Your Brief Content</Label>
                <Textarea
                  id="briefContent"
                  placeholder="Paste your rough brief here... Include any information you have about the project, target audience, objectives, etc."
                  rows={20}
                  value={briefContent}
                  onChange={(e) => setBriefContent(e.target.value)}
                  className="font-mono text-sm"
                />
              </div>

              <Button onClick={handleEnhance} size="lg" className="w-full gap-2">
                <Sparkles className="h-5 w-5" />
                Enhance with AI
              </Button>
            </CardContent>
          </Card>
        )}

        {step === "enhancing" && (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-20">
              <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
              <h3 className="text-2xl font-bold mb-2">Enhancing Your Brief...</h3>
              <p className="text-muted-foreground text-center max-w-md">
                Our AI is analyzing your content, extracting key information, and elevating it to professional standards
                with strategic insights and compelling propositions.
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
                    <CardDescription>Review your enhanced brief</CardDescription>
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
              <Button variant="outline" onClick={() => setStep("upload")} className="flex-1">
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
