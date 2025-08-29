"use client";

import { useState, useCallback } from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  Upload, 
  Settings, 
  Zap, 
  Download, 
  CheckCircle2, 
  AlertCircle,
  Info,
  Sparkles
} from "lucide-react";

import ImageUploader from "./image-uploader";
import ParameterSettings from "./parameter-settings";
import ProcessingStatus from "./processing-status";
import ResultsViewer from "./results-viewer";
import { ProcessingParameters, EmbroideryFileFormat } from "@/types/embroidery";

export type ConversionStep = "upload" | "parameters" | "processing" | "results";

interface ConversionState {
  currentStep: ConversionStep;
  projectUuid?: string;
  imageFile?: File;
  imagePreview?: string;
  parameters?: ProcessingParameters;
  fabricPreset?: string;
  targetFormat?: EmbroideryFileFormat;
  processingProgress: number;
  processingStage?: string;
  error?: string;
  results?: any;
}

export default function EmbroideryConverter() {
  const t = useTranslations("embroidery");
  
  const [state, setState] = useState<ConversionState>({
    currentStep: "upload",
    processingProgress: 0,
  });

  const updateState = useCallback((updates: Partial<ConversionState>) => {
    setState(prev => ({ ...prev, ...updates }));
  }, []);

  const handleImageUpload = useCallback((file: File, preview: string) => {
    updateState({
      imageFile: file,
      imagePreview: preview,
      currentStep: "parameters",
      error: undefined,
    });
  }, [updateState]);

  const handleParametersSubmit = useCallback((
    parameters: ProcessingParameters,
    fabricPreset: string,
    targetFormat: EmbroideryFileFormat,
    projectName: string
  ) => {
    updateState({
      parameters,
      fabricPreset,
      targetFormat,
      currentStep: "processing",
    });

    // Start processing
    startProcessing(projectName, parameters, fabricPreset, targetFormat);
  }, [updateState]);

  const startProcessing = async (
    projectName: string,
    parameters: ProcessingParameters,
    fabricPreset: string,
    targetFormat: EmbroideryFileFormat
  ) => {
    try {
      if (!state.imageFile) return;

      // Upload project
      const formData = new FormData();
      formData.append("image", state.imageFile);
      formData.append("projectName", projectName);
      formData.append("parameters", JSON.stringify(parameters));
      formData.append("fabricPreset", fabricPreset);

      const uploadResponse = await fetch("/api/embroidery/upload", {
        method: "POST",
        body: formData,
      });

      if (!uploadResponse.ok) {
        throw new Error("Upload failed");
      }

      const uploadData = await uploadResponse.json();
      const projectUuid = uploadData.data.projectUuid;

      updateState({ projectUuid });

      // Start processing
      const processResponse = await fetch("/api/embroidery/process", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ projectUuid, targetFormat }),
      });

      if (!processResponse.ok) {
        throw new Error("Processing start failed");
      }

      // Poll for progress
      pollProcessingStatus(projectUuid);

    } catch (error) {
      console.error("Processing error:", error);
      updateState({
        error: error instanceof Error ? error.message : "Processing failed",
      });
    }
  };

  const pollProcessingStatus = (projectUuid: string) => {
    const poll = async () => {
      try {
        const response = await fetch(`/api/embroidery/project/${projectUuid}`);
        if (!response.ok) return;

        const data = await response.json();
        const project = data.data;

        updateState({
          processingProgress: project.processing_progress || 0,
          processingStage: project.processing_stage,
        });

        if (project.processing_status === "completed") {
          updateState({
            currentStep: "results",
            results: project,
            processingProgress: 100,
          });
          return;
        }

        if (project.processing_status === "failed") {
          updateState({
            error: project.error_message || "Processing failed",
          });
          return;
        }

        // Continue polling
        setTimeout(poll, 2000);
      } catch (error) {
        console.error("Polling error:", error);
        setTimeout(poll, 5000);
      }
    };

    poll();
  };

  const resetConverter = () => {
    setState({
      currentStep: "upload",
      processingProgress: 0,
    });
  };

  const getStepIcon = (step: ConversionStep, isActive: boolean, isCompleted: boolean) => {
    const iconProps = {
      size: 20,
      className: isActive ? "text-blue-600" : isCompleted ? "text-green-600" : "text-gray-400"
    };

    switch (step) {
      case "upload": return <Upload {...iconProps} />;
      case "parameters": return <Settings {...iconProps} />;
      case "processing": return <Zap {...iconProps} />;
      case "results": return <Download {...iconProps} />;
    }
  };

  const isStepCompleted = (step: ConversionStep) => {
    const stepOrder: ConversionStep[] = ["upload", "parameters", "processing", "results"];
    const currentIndex = stepOrder.indexOf(state.currentStep);
    const stepIndex = stepOrder.indexOf(step);
    return stepIndex < currentIndex || (step === "results" && state.results);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center gap-2 mb-4">
          <Sparkles className="w-8 h-8 text-blue-600" />
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            StitchFlow
          </h1>
        </div>
        <p className="text-xl text-gray-600 mb-2">
          {t("converter.subtitle")}
        </p>
        <p className="text-gray-500">
          {t("converter.description")}
        </p>
      </div>

      {/* Progress Steps */}
      <Card className="mb-8">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            {(["upload", "parameters", "processing", "results"] as ConversionStep[]).map((step, index) => (
              <div key={step} className="flex items-center">
                <div className={`
                  flex items-center justify-center w-10 h-10 rounded-full border-2 transition-colors
                  ${state.currentStep === step 
                    ? "border-blue-600 bg-blue-50" 
                    : isStepCompleted(step)
                    ? "border-green-600 bg-green-50"
                    : "border-gray-300 bg-gray-50"
                  }
                `}>
                  {isStepCompleted(step) ? (
                    <CheckCircle2 size={20} className="text-green-600" />
                  ) : (
                    getStepIcon(step, state.currentStep === step, isStepCompleted(step))
                  )}
                </div>
                
                <div className="ml-3 flex-1">
                  <p className={`
                    text-sm font-medium
                    ${state.currentStep === step ? "text-blue-600" : isStepCompleted(step) ? "text-green-600" : "text-gray-500"}
                  `}>
                    {t(`converter.steps.${step}.title`)}
                  </p>
                  <p className="text-xs text-gray-500">
                    {t(`converter.steps.${step}.description`)}
                  </p>
                </div>

                {index < 3 && (
                  <div className={`
                    w-12 h-0.5 mx-4 transition-colors
                    ${isStepCompleted(step) ? "bg-green-600" : "bg-gray-300"}
                  `} />
                )}
              </div>
            ))}
          </div>

          {state.currentStep === "processing" && (
            <div className="mt-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-700">
                  {t(`converter.processing.${state.processingStage || "init"}`)}
                </span>
                <span className="text-sm text-gray-500">
                  {state.processingProgress}%
                </span>
              </div>
              <Progress value={state.processingProgress} className="w-full" />
            </div>
          )}
        </CardContent>
      </Card>

      {/* Error Alert */}
      {state.error && (
        <Card className="mb-8 border-red-200 bg-red-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-red-600" />
              <span className="text-red-700 font-medium">
                {t("converter.error")}
              </span>
            </div>
            <p className="text-red-600 mt-2">{state.error}</p>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={resetConverter}
              className="mt-3"
            >
              {t("converter.tryAgain")}
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Step Content */}
      <div className="space-y-6">
        {state.currentStep === "upload" && (
          <ImageUploader onUpload={handleImageUpload} />
        )}

        {state.currentStep === "parameters" && state.imageFile && state.imagePreview && (
          <ParameterSettings
            imageFile={state.imageFile}
            imagePreview={state.imagePreview}
            onSubmit={handleParametersSubmit}
            onBack={() => updateState({ currentStep: "upload" })}
          />
        )}

        {state.currentStep === "processing" && state.projectUuid && (
          <ProcessingStatus
            progress={state.processingProgress}
            status={state.processingProgress === 100 ? "completed" : "processing"}
            message={state.processingStage}
          />
        )}

        {state.currentStep === "results" && state.results && (
          <ResultsViewer
            results={state.results}
            onDownload={(result) => {
              // Handle download logic
              window.open(result.downloadUrl, '_blank');
            }}
            onPreview={(result) => {
              // Handle preview logic
              if (result.previewUrl) {
                window.open(result.previewUrl, '_blank');
              }
            }}
          />
        )}
      </div>

      {/* Features Info */}
      {state.currentStep === "upload" && (
        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card className="text-center">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-blue-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <Sparkles className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="font-semibold mb-2">{t("converter.features.ai.title")}</h3>
              <p className="text-sm text-gray-600">{t("converter.features.ai.description")}</p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-green-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <Settings className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="font-semibold mb-2">{t("converter.features.professional.title")}</h3>
              <p className="text-sm text-gray-600">{t("converter.features.professional.description")}</p>
            </CardContent>
          </Card>

          <Card className="text-center">
            <CardContent className="p-6">
              <div className="w-12 h-12 bg-purple-100 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <Download className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="font-semibold mb-2">{t("converter.features.formats.title")}</h3>
              <p className="text-sm text-gray-600">{t("converter.features.formats.description")}</p>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}