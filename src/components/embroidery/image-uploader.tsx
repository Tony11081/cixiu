"use client";

import { useState, useCallback, useRef } from "react";
import { useTranslations } from "next-intl";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Upload, 
  Image as ImageIcon, 
  X,
  FileImage,
  AlertTriangle,
  Info
} from "lucide-react";

interface ImageUploaderProps {
  onUpload: (file: File, preview: string) => void;
}

const SUPPORTED_FORMATS = ["image/jpeg", "image/jpg", "image/png", "image/gif", "image/bmp"];
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export default function ImageUploader({ onUpload }: ImageUploaderProps) {
  const t = useTranslations("embroidery");
  const [dragActive, setDragActive] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const validateFile = (file: File): string | null => {
    if (!SUPPORTED_FORMATS.includes(file.type)) {
      return t("upload.errors.invalidFormat");
    }
    if (file.size > MAX_FILE_SIZE) {
      return t("upload.errors.tooLarge");
    }
    return null;
  };

  const handleFile = useCallback((file: File) => {
    const validationError = validateFile(file);
    if (validationError) {
      setError(validationError);
      return;
    }

    setError(null);
    setSelectedFile(file);

    // Create preview
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setPreview(result);
    };
    reader.readAsDataURL(file);
  }, [t]);

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  }, [handleFile]);

  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  }, [handleFile]);

  const clearSelection = () => {
    setSelectedFile(null);
    setPreview(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleUpload = () => {
    if (selectedFile && preview) {
      onUpload(selectedFile, preview);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Upload className="w-5 h-5" />
            {t("upload.title")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {!preview ? (
            <div
              className={`
                relative border-2 border-dashed rounded-lg p-8 transition-colors
                ${dragActive 
                  ? "border-blue-500 bg-blue-50" 
                  : "border-gray-300 hover:border-gray-400 hover:bg-gray-50"
                }
              `}
              onDragEnter={handleDrag}
              onDragLeave={handleDrag}
              onDragOver={handleDrag}
              onDrop={handleDrop}
            >
              <div className="text-center">
                <div className="mx-auto w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                  <ImageIcon className="w-6 h-6 text-gray-600" />
                </div>
                
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {t("upload.dropzone.title")}
                </h3>
                <p className="text-gray-500 mb-4">
                  {t("upload.dropzone.subtitle")}
                </p>
                
                <Button 
                  onClick={() => fileInputRef.current?.click()}
                  className="mb-4"
                >
                  <FileImage className="w-4 h-4 mr-2" />
                  {t("upload.selectFile")}
                </Button>
                
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={SUPPORTED_FORMATS.join(",")}
                  onChange={handleFileSelect}
                  className="hidden"
                />
                
                <div className="text-xs text-gray-400">
                  {t("upload.supportedFormats")}: {SUPPORTED_FORMATS.map(f => f.split("/")[1].toUpperCase()).join(", ")}
                  <br />
                  {t("upload.maxSize")}: 10MB
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="relative">
                <img
                  src={preview}
                  alt="Preview"
                  className="max-w-full max-h-96 mx-auto rounded-lg shadow-lg"
                />
                <Button
                  variant="destructive"
                  size="sm"
                  className="absolute top-2 right-2"
                  onClick={clearSelection}
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
              
              {selectedFile && (
                <div className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <FileImage className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-sm">{selectedFile.name}</p>
                      <p className="text-xs text-gray-500">
                        {(selectedFile.size / (1024 * 1024)).toFixed(1)}MB • 
                        {selectedFile.type.split("/")[1].toUpperCase()}
                      </p>
                    </div>
                  </div>
                  
                  <Button onClick={handleUpload}>
                    {t("upload.continue")}
                  </Button>
                </div>
              )}
            </div>
          )}

          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg">
              <div className="flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                <span className="text-red-700 text-sm font-medium">
                  {error}
                </span>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upload Tips */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
            <div>
              <h4 className="font-medium text-sm mb-2">{t("upload.tips.title")}</h4>
              <ul className="text-xs text-gray-600 space-y-1">
                <li>• {t("upload.tips.highResolution")}</li>
                <li>• {t("upload.tips.clearImage")}</li>
                <li>• {t("upload.tips.simpleDesigns")}</li>
                <li>• {t("upload.tips.contrastColors")}</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Supported Formats */}
      <Card>
        <CardContent className="p-4">
          <h4 className="font-medium text-sm mb-3">{t("upload.formats.title")}</h4>
          <div className="flex flex-wrap gap-2">
            {["JPG", "PNG", "GIF", "BMP"].map(format => (
              <Badge key={format} variant="secondary" className="text-xs">
                {format}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}