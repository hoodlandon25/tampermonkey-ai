import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Copy, Check } from "lucide-react";
import { toast } from "sonner";

export default function ScriptGenerator() {
  const [prompt, setPrompt] = useState("");
  const [generatedScript, setGeneratedScript] = useState("");
  const [copied, setCopied] = useState(false);

  const generateMutation = trpc.script.generate.useMutation({
    onSuccess: (data) => {
      setGeneratedScript(data.script);
      toast.success("Script generated successfully!");
    },
    onError: (error) => {
      toast.error(error.message || "Failed to generate script");
    },
  });

  const handleGenerate = () => {
    if (!prompt.trim()) {
      toast.error("Please enter a description");
      return;
    }
    setGeneratedScript("");
    setCopied(false);
    generateMutation.mutate({ prompt });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedScript);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error("Failed to copy");
    }
  };

  return (
    <div className="container max-w-4xl py-8">
      <div className="mb-8 text-center">
        <h1 className="text-4xl font-bold mb-2">Tampermonkey AI Script Generator</h1>
        <p className="text-muted-foreground">
          Describe what you want your userscript to do, and AI will generate it for you
        </p>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>Describe Your Script</CardTitle>
          <CardDescription>
            Be specific about what you want the script to do and which website it should work on
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea
            placeholder="Example: Create a userscript that changes the background color of google.com to light blue"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            rows={4}
            className="resize-none"
          />
          <Button
            onClick={handleGenerate}
            disabled={generateMutation.isPending || !prompt.trim()}
            className="w-full"
          >
            {generateMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Generating...
              </>
            ) : (
              "Generate Script"
            )}
          </Button>
        </CardContent>
      </Card>

      {generatedScript && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Generated Script</CardTitle>
              <Button
                variant="outline"
                size="sm"
                onClick={handleCopy}
                className="gap-2"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4" />
                    Copied
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copy
                  </>
                )}
              </Button>
            </div>
            <CardDescription>
              Copy this script and paste it into Tampermonkey
            </CardDescription>
          </CardHeader>
          <CardContent>
            <pre className="bg-secondary p-4 rounded-lg overflow-x-auto text-sm">
              <code>{generatedScript}</code>
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
