"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Settings, 
  ArrowLeft,
  ArrowRight,
  Palette,
  Ruler,
  Zap,
  Layers,
  Info,
  Sparkles
} from "lucide-react";

import { ProcessingParameters, EmbroideryFileFormat, FabricPreset } from "@/types/embroidery";

interface ParameterSettingsProps {
  imageFile: File;
  imagePreview: string;
  onSubmit: (
    parameters: ProcessingParameters,
    fabricPreset: string,
    targetFormat: EmbroideryFileFormat,
    projectName: string
  ) => void;
  onBack: () => void;
}

export default function ParameterSettings({ 
  imageFile, 
  imagePreview, 
  onSubmit, 
  onBack 
}: ParameterSettingsProps) {
  const t = useTranslations("embroidery");
  
  const [projectName, setProjectName] = useState("");
  const [parameters, setParameters] = useState<ProcessingParameters>({
    colorCount: 6,
    maxWidth: 100,
    maxHeight: 80,
    stitchDensity: 0.6,
    removeBackground: true,
    qualityMode: "standard",
    stitchTypes: ["run", "satin", "fill"],
    pullCompensation: 2,
    underlayEnabled: true,
    underlayType: "edge-run",
  });
  
  const [fabricPreset, setFabricPreset] = useState("Cotton Standard");
  const [targetFormat, setTargetFormat] = useState<EmbroideryFileFormat>("DST");
  const [fabricPresets, setFabricPresets] = useState<FabricPreset[]>([]);
  const [activeTab, setActiveTab] = useState("basic");

  // Load fabric presets
  useEffect(() => {
    fetch("/api/embroidery/fabric-presets")
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setFabricPresets(data.data);
        }
      })
      .catch(console.error);
  }, []);

  // Generate project name from image file
  useEffect(() => {
    const baseName = imageFile.name.replace(/\.[^/.]+$/, "");
    setProjectName(`${baseName}_embroidery`);
  }, [imageFile]);

  const updateParameter = (key: keyof ProcessingParameters, value: any) => {
    setParameters(prev => ({ ...prev, [key]: value }));
  };

  const handleStitchTypeToggle = (type: "run" | "satin" | "fill") => {
    setParameters(prev => {
      const types = prev.stitchTypes.includes(type)
        ? prev.stitchTypes.filter(t => t !== type)
        : [...prev.stitchTypes, type];
      
      // Ensure at least one type is selected
      return { ...prev, stitchTypes: types.length > 0 ? types : [type] };
    });
  };

  const getFormatInfo = (format: EmbroideryFileFormat) => {
    const formats = {
      DST: { name: "Tajima DST", desc: "Professional standard", machines: "Tajima, SWF" },
      PES: { name: "Brother PES", desc: "Home embroidery", machines: "Brother, Babylock" },
      EXP: { name: "Melco EXP", desc: "Industrial grade", machines: "Melco, Bernina" },
      JEF: { name: "Janome JEF", desc: "Home machines", machines: "Janome, Elna" },
    };
    return formats[format];
  };

  const selectedFabricData = fabricPresets.find(p => p.preset_name === fabricPreset);

  const estimatedStitches = Math.round(
    (parameters.maxWidth * parameters.maxHeight * parameters.colorCount) / (parameters.stitchDensity * 100)
  );

  const estimatedTime = Math.ceil(estimatedStitches / 1000);

  const canSubmit = projectName.trim() && parameters.colorCount >= 2;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" />
              {t("parameters.title")}
            </CardTitle>
            <Button variant="ghost" onClick={onBack}>
              <ArrowLeft className="w-4 h-4 mr-2" />
              {t("common.back")}
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Image Preview */}
            <div>
              <h3 className="font-medium mb-4">{t("parameters.preview")}</h3>
              <div className="relative">
                <img
                  src={imagePreview}
                  alt="Preview"
                  className="w-full max-h-80 object-contain rounded-lg border"
                />
                <div className="absolute bottom-2 left-2 bg-black/70 text-white text-xs px-2 py-1 rounded">
                  {imageFile.name}
                </div>
              </div>
              
              {/* Estimated Results */}
              <Card className="mt-4">
                <CardContent className="p-4">
                  <h4 className="font-medium text-sm mb-3 flex items-center gap-2">
                    <Sparkles className="w-4 h-4" />
                    {t("parameters.estimates")}
                  </h4>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-500">{t("parameters.estimatedStitches")}</span>
                      <p className="font-medium">{estimatedStitches.toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-gray-500">{t("parameters.estimatedTime")}</span>
                      <p className="font-medium">{estimatedTime} {t("common.minutes")}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Settings */}
            <div>
              {/* Project Name */}
              <div className="mb-6">
                <Label htmlFor="projectName" className="text-sm font-medium">
                  {t("parameters.projectName")}
                </Label>
                <Input
                  id="projectName"
                  value={projectName}
                  onChange={(e) => setProjectName(e.target.value)}
                  className="mt-1"
                  placeholder={t("parameters.projectNamePlaceholder")}
                />
              </div>

              {/* Settings Tabs */}
              <Tabs value={activeTab} onValueChange={setActiveTab}>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="basic" className="text-xs">
                    <Palette className="w-3 h-3 mr-1" />
                    {t("parameters.tabs.basic")}
                  </TabsTrigger>
                  <TabsTrigger value="advanced" className="text-xs">
                    <Zap className="w-3 h-3 mr-1" />
                    {t("parameters.tabs.advanced")}
                  </TabsTrigger>
                  <TabsTrigger value="output" className="text-xs">
                    <Layers className="w-3 h-3 mr-1" />
                    {t("parameters.tabs.output")}
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="basic" className="space-y-4">
                  {/* Colors */}
                  <div>
                    <Label className="text-sm font-medium mb-2 block">
                      {t("parameters.colorCount")} ({parameters.colorCount})
                    </Label>
                    <Slider
                      value={[parameters.colorCount]}
                      onValueChange={([value]) => updateParameter("colorCount", value)}
                      max={12}
                      min={2}
                      step={1}
                      className="mt-2"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>2</span>
                      <span>12</span>
                    </div>
                  </div>

                  {/* Size */}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label className="text-sm font-medium">
                        {t("parameters.width")} (mm)
                      </Label>
                      <Input
                        type="number"
                        value={parameters.maxWidth}
                        onChange={(e) => updateParameter("maxWidth", parseInt(e.target.value) || 0)}
                        min={10}
                        max={360}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-sm font-medium">
                        {t("parameters.height")} (mm)
                      </Label>
                      <Input
                        type="number"
                        value={parameters.maxHeight}
                        onChange={(e) => updateParameter("maxHeight", parseInt(e.target.value) || 0)}
                        min={10}
                        max={200}
                        className="mt-1"
                      />
                    </div>
                  </div>

                  {/* Quality Mode */}
                  <div>
                    <Label className="text-sm font-medium mb-2 block">
                      {t("parameters.qualityMode")}
                    </Label>
                    <Select
                      value={parameters.qualityMode}
                      onValueChange={(value) => updateParameter("qualityMode", value)}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="high">{t("parameters.quality.high")}</SelectItem>
                        <SelectItem value="standard">{t("parameters.quality.standard")}</SelectItem>
                        <SelectItem value="fast">{t("parameters.quality.fast")}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Remove Background */}
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-medium">
                      {t("parameters.removeBackground")}
                    </Label>
                    <Switch
                      checked={parameters.removeBackground}
                      onCheckedChange={(checked) => updateParameter("removeBackground", checked)}
                    />
                  </div>
                </TabsContent>

                <TabsContent value="advanced" className="space-y-4">
                  {/* Stitch Density */}
                  <div>
                    <Label className="text-sm font-medium mb-2 block">
                      {t("parameters.stitchDensity")} ({parameters.stitchDensity}mm)
                    </Label>
                    <Slider
                      value={[parameters.stitchDensity]}
                      onValueChange={([value]) => updateParameter("stitchDensity", value)}
                      max={2.0}
                      min={0.3}
                      step={0.1}
                      className="mt-2"
                    />
                    <div className="flex justify-between text-xs text-gray-500 mt-1">
                      <span>Fine (0.3)</span>
                      <span>Coarse (2.0)</span>
                    </div>
                  </div>

                  {/* Stitch Types */}
                  <div>
                    <Label className="text-sm font-medium mb-3 block">
                      {t("parameters.stitchTypes")}
                    </Label>
                    <div className="flex gap-2">
                      {(["run", "satin", "fill"] as const).map(type => (
                        <Button
                          key={type}
                          variant={parameters.stitchTypes.includes(type) ? "default" : "outline"}
                          size="sm"
                          onClick={() => handleStitchTypeToggle(type)}
                        >
                          {t(`parameters.stitchType.${type}`)}
                        </Button>
                      ))}
                    </div>
                  </div>

                  {/* Pull Compensation */}
                  <div>
                    <Label className="text-sm font-medium mb-2 block">
                      {t("parameters.pullCompensation")} ({parameters.pullCompensation}%)
                    </Label>
                    <Slider
                      value={[parameters.pullCompensation]}
                      onValueChange={([value]) => updateParameter("pullCompensation", value)}
                      max={10}
                      min={-5}
                      step={0.5}
                      className="mt-2"
                    />
                  </div>

                  {/* Underlay Settings */}
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <Label className="text-sm font-medium">
                        {t("parameters.underlay")}
                      </Label>
                      <Switch
                        checked={parameters.underlayEnabled}
                        onCheckedChange={(checked) => updateParameter("underlayEnabled", checked)}
                      />
                    </div>
                    
                    {parameters.underlayEnabled && (
                      <Select
                        value={parameters.underlayType}
                        onValueChange={(value) => updateParameter("underlayType", value)}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="edge-run">{t("parameters.underlayType.edgeRun")}</SelectItem>
                          <SelectItem value="zigzag">{t("parameters.underlayType.zigzag")}</SelectItem>
                          <SelectItem value="none">{t("parameters.underlayType.none")}</SelectItem>
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="output" className="space-y-4">
                  {/* Fabric Preset */}
                  <div>
                    <Label className="text-sm font-medium mb-2 block">
                      {t("parameters.fabricPreset")}
                    </Label>
                    <Select value={fabricPreset} onValueChange={setFabricPreset}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {fabricPresets.map(preset => (
                          <SelectItem key={preset.preset_name} value={preset.preset_name}>
                            {preset.preset_name} ({preset.fabric_type})
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    
                    {selectedFabricData && (
                      <div className="mt-2 p-3 bg-gray-50 rounded-lg text-sm">
                        <p><span className="font-medium">{t("parameters.needle")}:</span> {selectedFabricData.needle_type}</p>
                        <p><span className="font-medium">{t("parameters.thread")}:</span> {selectedFabricData.thread_weight}</p>
                        <p><span className="font-medium">{t("parameters.stabilizer")}:</span> {selectedFabricData.stabilizer_type}</p>
                      </div>
                    )}
                  </div>

                  {/* Output Format */}
                  <div>
                    <Label className="text-sm font-medium mb-2 block">
                      {t("parameters.outputFormat")}
                    </Label>
                    <div className="grid grid-cols-2 gap-2">
                      {(["DST", "PES", "EXP", "JEF"] as EmbroideryFileFormat[]).map(format => {
                        const info = getFormatInfo(format);
                        return (
                          <Card
                            key={format}
                            className={`cursor-pointer transition-colors ${
                              targetFormat === format 
                                ? "border-blue-500 bg-blue-50" 
                                : "hover:border-gray-300"
                            }`}
                            onClick={() => setTargetFormat(format)}
                          >
                            <CardContent className="p-3">
                              <div className="flex items-center justify-between mb-1">
                                <span className="font-medium text-sm">{format}</span>
                                {targetFormat === format && (
                                  <Badge variant="default" size="sm">Selected</Badge>
                                )}
                              </div>
                              <p className="text-xs text-gray-600 mb-1">{info.desc}</p>
                              <p className="text-xs text-gray-500">{info.machines}</p>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </div>
                </TabsContent>
              </Tabs>

              <Separator className="my-6" />

              {/* Action Buttons */}
              <div className="flex gap-3">
                <Button variant="outline" onClick={onBack} className="flex-1">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  {t("common.back")}
                </Button>
                <Button 
                  onClick={() => onSubmit(parameters, fabricPreset, targetFormat, projectName)}
                  disabled={!canSubmit}
                  className="flex-1"
                >
                  <ArrowRight className="w-4 h-4 mr-2" />
                  {t("parameters.startProcessing")}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}